import sys, json, collections, statistics
def stat(a):
    return [len(a), round(statistics.median(a)/1000,2), round(max(a)/1000,2),round(sum(a)/1000,1)]
for filename in sys.argv[1:]:
    f=json.load(open(filename))
    ev=f['traceEvents']
    threads={(e['pid'],e['tid']):e['args']['name'] for e in ev if e['name']=='thread_name'}
    groups=collections.defaultdict(list)
    main=[]
    for e in ev:
        if e['ph']!='X' or not e.get('dur'): continue
        t=threads.get((e['pid'],e['tid']),str(e['tid']))
        n=e['name']
        groups[(t,n)].append(e['dur'])
        if t=='CrRendererMain' and n=='FireAnimationFrame': main.append(e)
    top=sorted(groups.items(),key=lambda x:max(x[1]),reverse=True)
    print(filename, len(ev))
    for (t,n), durations in top[:38]: print('%-21s %-54s %s'%(t,n,str(stat(durations))))
    # Each category below can overlap or nest; do not sum them as a frame cost.
    print("Longest animation callbacks:")
    for a in sorted(main,key=lambda e:e['dur'],reverse=True)[:8]:
        nested=sorted((e for e in ev if e.get('dur',0)>1500 and e.get('tid')==a['tid'] and e.get('pid')==a['pid'] and a['ts']<=e.get('ts',0) and e.get('ts',0)+e.get('dur',0)<=a['ts']+a['dur']),key=lambda e:e['dur'],reverse=True)
        print(round(a['dur']/1000,2),[(e['name'],round(e['dur']/1000,2)) for e in nested[1:7]])
