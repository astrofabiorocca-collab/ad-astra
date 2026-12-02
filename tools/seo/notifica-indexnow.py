"""Notify published sitemap URLs only; explicit --submit, after deployment and key check."""
from pathlib import Path
from urllib.parse import urlparse
import argparse,json,subprocess,tempfile,xml.etree.ElementTree as ET,datetime

root=Path(__file__).resolve().parents[2]
parser=argparse.ArgumentParser();parser.add_argument('--submit',action='store_true');parser.add_argument('--report',type=Path,required=True);args=parser.parse_args()
config=json.loads((root/'docs/indexnow.json').read_text(encoding='utf-8'));host=config['host'];keyFile=config['keyFile'];key=(root/keyFile).read_text(encoding='utf-8').strip()
urls=[x.text for x in ET.parse(root/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
assert len(urls)==len(set(urls)) and 0<len(urls)<=10000
assert all(urlparse(u).scheme=='https' and urlparse(u).netloc==host and not urlparse(u).fragment for u in urls)
report={'date':datetime.datetime.now(datetime.timezone.utc).isoformat(),'host':host,'urls':len(urls),'submitted':False,'note':'Receipt is not proof of indexing or ranking.'}
if args.submit:
 check=subprocess.run(['curl.exe','-fsS','--max-time','35','https://'+host+'/'+keyFile],capture_output=True,encoding='utf-8')
 assert check.returncode==0 and check.stdout.strip()==key,'Published ownership file not available; no URLs submitted.'
 payload={'host':host,'key':key,'keyLocation':'https://'+host+'/'+keyFile,'urlList':urls}
 with tempfile.TemporaryDirectory() as temp:
  file=Path(temp)/'request.json';file.write_text(json.dumps(payload),encoding='utf-8')
  r=subprocess.run(['curl.exe','-sS','--max-time','45','-X','POST','https://api.indexnow.org/indexnow','-H','Content-Type: application/json; charset=utf-8','--data-binary','@'+str(file),'-w','\nHTTPSTATUS:%{http_code}'],capture_output=True,encoding='utf-8',errors='replace')
 body,_,status=r.stdout.rpartition('\nHTTPSTATUS:');report.update(status=int(status) if status.isdigit() else 0,response=body,error=r.stderr.strip() or None,submitted=r.returncode==0 and status in ['200','202'])
args.report.parent.mkdir(parents=True,exist_ok=True);args.report.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report,ensure_ascii=True))
