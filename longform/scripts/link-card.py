"""Encode only the existing exercise URL from the site README, with no network or tracking."""
import sys,re,json
from pathlib import Path
sys.path.insert(0,'work/qrpkgs')
import qrcode
url=re.search(r'https://[^)\s]+/#pm/major/lab/crash',Path('../README.md').read_text()).group()
assert url.startswith('https://zhixu-ruankao-studio.') and 'chatgpt.site/'in url
qr=qrcode.QRCode(version=None,error_correction=qrcode.constants.ERROR_CORRECT_Q,border=4,box_size=4)
qr.add_data(url);qr.make(fit=True)
mask=[''.join('1'if v else'0'for v in line)for line in qr.get_matrix()]
Path('content/link.json').write_text(json.dumps({'url':url,'mask':mask},ensure_ascii=False,indent=2)+'\n')
print(url,len(mask))
