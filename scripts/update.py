"""Build a public index. Abstracts are transient inputs, never part of the index."""
import concurrent.futures, datetime as dt, email.utils, html, json, re, time
from pathlib import Path
from urllib.parse import urlencode, quote, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

today = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date()
target = Path('public/feed.json')
rules = [
 ('通感一体化',r'\bISAC\b|integrated sensing|joint radar|radar.communication'),
 ('智能无线系统',r'AI.RAN|intelligent reflecting|smart radio|neural receiver|AI.native|machine learning|deep learning|reinforcement learning|transformer|neural network'),
 ('6G',r'\b6G\b|beyond 5G|terahertz'),
 ('信号处理',r'signal processing|OFDM|beamform|channel estimation|adaptive filter|waveform|radar|array processing|compressed sensing|spectral estimation|direction.of.arrival|modulation|MIMO|pulse.delay|synchronization|equaliz'),
 ('无线通信',r'wireless (?:communication|network|link|system|channel|sensor|power|transmission|signal|localization|access|propagation|resource|fading)|\bcellular\b|MIMO|6G|5G|satellite communication|radio access|telecom|mmwave|wideband|mobile network|antenna|Wi-Fi|massive mimo|base station|reconfigurable intelligent|radio network|RIS.assisted|beamform|OFDM|radio frequency|\bRF\b|\bRAN\b')
]
def topics(title):
    found=[name for name,rx in rules if re.search(rx,title,re.I)]
    if found==['智能无线系统'] or re.search(r'cryptograph|cyberattack|attack on|jamming attack|MRI|medical|healthcare|genomic|physiology|bioelectronic|quantum key|security of|implant|calorimetry|neuro|spinal|human tissue|microglia', title,re.I):return []
    return found
def clean(s):
    return ' '.join(re.sub('<[^>]*>',' ',html.unescape(s or '')).split())
def fetch(url):
    with urlopen(Request(url,headers={'User-Agent':'SpectrumNotes/1.0 (public academic reader)'}),timeout=22) as res:
        return res.read(7_000_000)
def fresh(date,days=120):
    try:return 0 <= (today-dt.date.fromisoformat(date)).days <= days
    except (ValueError,TypeError):return False
def arxiv(raw):
    for e in ET.fromstring(raw).findall('{*}entry'):
        get=lambda k:e.findtext('{*}'+k,'')
        match=re.search(r'/abs/(\d{4}\.\d{4,5})(?:v\d+)?$',get('id'))
        name=clean(get('title')); tags=topics(name); date=get('published')[:10]
        if not match or not tags or not fresh(date,45): continue
        code=match[1]; authors=[clean(a.text) for a in e.findall('{*}author/{*}name')]
        yield dict(id='arxiv-'+code,url='https://arxiv.org/abs/'+code,title=name,date=date,
              source='arXiv',type='preprint',topics=tags,authors='、'.join(authors[:4])+(' 等' if len(authors)>4 else ''),abstract=clean(get('summary'))[:3000])
def cross(raw):
    for i in json.loads(raw)['message']['items']:
        name=clean((i.get('title') or [''])[0]); tags=topics(name)
        doi=i.get('DOI','').lower()
        parts=(i.get('published-online') or i.get('published') or {}).get('date-parts',[[]])[0]
        if not tags or len(parts)!=3 or not re.fullmatch(r'10\.\d{4,9}/[^\s<>"]+',doi):continue
        try: date=dt.date(*parts).isoformat()
        except:continue
        if not fresh(date):continue
        authors=[' '.join([a.get('given',''),a.get('family','')]).strip() for a in i.get('author',[])]
        yield dict(id='doi-'+doi.encode().hex(),url='https://doi.org/'+quote(doi,safe='/().-'),title=name,date=date,
              source=clean((i.get('container-title') or ['Crossref'])[0])[:120],type='unverified',topics=tags,
              authors='、'.join(authors[:4])+(' 等' if len(authors)>4 else ''),abstract=clean(i.get('abstract',''))[:2500])
def standards(raw):
    for path,inner in re.findall(r'<a\s+[^>]*href="(/news-events/3gpp-news/[\w-]+)"[^>]*>(.*?)</a>',raw.decode(),re.S):
        title=re.search(r'<h3[^>]*>(.*?)</h3>',inner,re.S); date=re.search(r'datetime="([\d-]{10})',inner)
        if title and date and fresh(date[1],180) and re.search(r'RAN|6G|5G|radio|release|spectrum|antenna|satellite|NR\b|ISAC',clean(title[1]),re.I):
            yield dict(source='3GPP',title=clean(title[1]),url='https://www.3gpp.org'+path,date=date[1])
def news(raw,domain,label):
    for i in ET.fromstring(raw).findall('.//item'):
        src=i.find('source'); url=i.findtext('link','')
        if src is None or urlsplit(src.get('url','')).hostname not in {domain,'www.'+domain} or not url.startswith('https://news.google.com/rss/articles/'):continue
        title=clean(i.findtext('title')).rsplit(' - ',1)[0]
        try:date=email.utils.parsedate_to_datetime(i.findtext('pubDate')).date().isoformat()
        except:continue
        if topics(title) and fresh(date,150):
            yield dict(source=label,title=title,url=url,date=date)
def update():
    old=json.loads(target.read_text()) if target.exists() else {}
    articles={i['id']:i for i in old.get('items',[]) if topics(i['title']) and fresh(i['date'],180)}
    industry={i['url']:i for i in old.get('industry',[]) if fresh(i['date'],180)}
    stats={}; sources=[]
    for name,prefix in [('IEEE','10.1109'),('Nature','10.1038'),('Springer','10.1007'),('Science','10.1126')]:
        fields={'query.title':'wireless communication signal processing','filter':f'prefix:{prefix},type:journal-article,from-pub-date:{today-dt.timedelta(days=60)},until-pub-date:{today}','rows':35,'select':'DOI,title,published,published-online,container-title,author,abstract'}
        sources.append((name,'https://api.crossref.org/works?'+urlencode(fields),cross,False))
    sources.append(('3GPP','https://www.3gpp.org/news-events/3gpp-news',standards,True))
    for label,site in [('华为','www.huawei.com/en/news/'),('Ericsson','www.ericsson.com/en/'),('Nokia','www.nokia.com/newsroom/')]:
        url='https://news.google.com/rss/search?'+urlencode(dict(q='site:'+site+' (6G OR 5G OR AI-RAN OR wireless) when:120d',hl='en-US',gl='US',ceid='US:en'))
        domain=site.split('/')[0].removeprefix('www.')
        sources.append((label,url,lambda raw,d=domain,l=label:news(raw,d,l),True))
    def collect(args):
        name,url,parse,isNews=args
        try:
            try:records=list(parse(fetch(url)))
            except Exception as ex:
                if getattr(ex,'code',0)!=429:raise
                time.sleep(8)
                records=list(parse(fetch(url)))
            return name,records,isNews
        except Exception as error:
            print('Source unavailable:',name,type(error).__name__,getattr(error,'code',''))
            return name,None,isNews
    def apply(result):
        name,items,isNews=result
        stats[name]=len(items) if items is not None else None
        for entry in items or []:
            if isNews:industry[entry['url']]=entry
            elif len(entry['id'])<=150 and entry['authors'] and len(entry['title'])<=500:
                key=entry['id']
                prior=articles.get(key,{})
                if prior.get('guide') and prior['title']==entry['title']:entry['guide']=prior['guide']
                articles[key]=entry
    def gather_arxiv():
        for cat in ['eess.SP','cs.IT','cs.NI']:
            url='https://export.arxiv.org/api/query?search_query=cat:'+cat+'&sortBy=submittedDate&sortOrder=descending&max_results=50'
            apply(collect(('arXiv '+cat,url,arxiv,False)))
            if cat!='cs.NI':time.sleep(3.5)
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        job=pool.submit(gather_arxiv)
        for res in pool.map(collect,sources):apply(res)
        job.result()
    print(stats)
    if not any(stats.values()): raise SystemExit('No new source data. Previous public feed preserved.')
    candidates=[]; seen=set(); counts={}
    for a in sorted(articles.values(),key=lambda a:a['date'],reverse=True):
        norm=re.sub(r'\W','',a['title']).lower()
        if norm in seen:continue
        key=a['source'] if a['type']!='preprint' else a['topics'][0]
        counts[key]=counts.get(key,0)+1
        if counts[key]>18 and not a.get('guide'):continue
        seen.add(norm);candidates.append(a)
    jobs=[]
    for tag,_ in rules:
        for a in candidates:
            if tag in a['topics'] and not a.get('guide') and len(a.get('abstract',''))>=300 and a not in jobs:
                jobs.append(a);break
    Path('pending.json').write_text(json.dumps(jobs[:3],ensure_ascii=False))
    for a in candidates:a.pop('abstract',None)
    seen=set();digest=[]
    for a in sorted(industry.values(),key=lambda a:a['date'],reverse=True):
        if a['title'] not in seen and sum(i['source']==a['source'] for i in digest)<5:
            seen.add(a['title']);digest.append(a)
    data={'at':int(time.time()*1000),'stats':stats,'items':candidates[:120],'industry':digest}
    target.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
if __name__=='__main__':update()
