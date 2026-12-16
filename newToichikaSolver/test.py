import requests
import re

pzvurls = []

for no in range(1, 4):
    r = requests.get(
        f"https://puzsq.jp/main/index.php?puzzle=104&author=0&page={no}")
    urls = re.finditer(
        r'href=\"\.\.\/main\/puzzle_play\.php\?pid=(\d{1,5})\"', r.text)
    for url in urls:
        pid = url.group(1)
        print(pid)

        s = requests.get(f"https://puzsq.jp/main/puzzle_play.php?pid={pid}")
        pzvurl = re.search(r'href="(http://pzv.jp/p.html[^"]+?)"', s.text)
        if(pzvurl):
            pzvurls.append(pzvurl.group(1))

with open("hoge.txt", "w", encoding="utf-8") as f:
    f.write(",".join(pzvurls))
