import sys,os,glob,soundfile as sf,lameenc,json
ids={l['id'] for l in json.load(open(sys.argv[3],encoding='utf8'))['lineas']}
os.makedirs(sys.argv[2],exist_ok=True);t=0
for p in sorted(glob.glob(sys.argv[1]+'/*.wav')):
    i=os.path.basename(p)[:-4]
    if i not in ids: continue
    x,f=sf.read(p,dtype='int16');e=lameenc.Encoder();e.set_bit_rate(96);e.set_in_sample_rate(f);e.set_channels(1);e.set_quality(2);e.silence()
    b=e.encode(x.tobytes())+e.flush();open(f'{sys.argv[2]}/{i}.mp3','wb').write(b);t+=len(b)
print(len(ids),round(t/1024),'KB')
