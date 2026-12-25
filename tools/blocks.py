"""Rebuild three OSM neighborhoods and an original island resort. Requires Shapely 2.1+."""
from pathlib import Path
import json,random,math
from shapely import Polygon,Point,LineString,box,union_all,constrained_delaunay_triangles,get_parts
root=Path(__file__).resolve().parent.parent
def flat(o):
 for v in get_parts(o):
  if v.geom_type=='Polygon' and not v.is_empty:yield v
  elif v.geom_type in ['MultiPolygon','GeometryCollection']:yield from flat(v)
def mesh(o):
 points=[]
 for v in flat(o.simplify(.16)):
  for poly in get_parts(constrained_delaunay_triangles(v)):
   points+=list(poly.exterior.coords)[:3]
 return [round(p,2) for pt in points for p in pt]
def prep(i):
 d=json.loads((root/f'work/{i}/district.json').read_text())
 rng=random.Random(i+8)
 half=d['meta']['half'];sq=box(-half,-half,half,half)
 def region(arr):
  return sq.intersection(union_all([Polygon(r[0],r[1:]).buffer(0) for r in arr if len(r[0])>=3]))
 roads=region(d['roads']);water=region(d['water']);paths=region(d['paths'])
 road=roads.union(paths)
 lawn=region([a['r'] for a in d['lawns']]).difference(water)
 near=road.buffer(1.65,quad_segs=2).intersection(sq)
 quay=region(d['quay'])
 region0=sq.difference(union_all([water,near,lawn,quay]))
 ground=sq.difference(water);bridge=water.intersection(roads)
 blocks=[]
 for z in flat(region0.buffer(-.75,quad_segs=1)):
  if z.area>80:blocks.append(z)
 # Preserve public plazas for the observation tower and the park clock.
 plaza={0:box(-104,-76,-72,-44),4:box(13,-57,37,-32)}.get(i,Polygon())
 space=union_all(blocks).difference(plaza)
 # Prefer building sites nearest an access road and center, fit full square foundations.
 options=[];plots=[];foot=[]
 for w in [22,19,16,14,13,12]:
  for x in range(int(-half+w*.5)+1,int(half-w*.5),3):
   for y in range(int(-half+w*.5)+1,int(half-w*.5),3):
    pt=Point(x,y);site=box(x-w*.5,y-w*.5,x+w*.5,y+w*.5)
    if not space.contains(site):continue
    options.append((.48*math.hypot(x,y)+pt.distance(road)*1.3-3*w,x,y,w,site))
 for _,x,y,w,p in sorted(options):
  if any(p.distance(f)<1 for f in foot):continue
  plots.append([x,y,w]);foot.append(p)
  if len(plots)>=28:break
 plots.sort(key=lambda p:math.hypot(*p[:2])-p[2]*2)
 trees=[];treearea=ground.difference(union_all([roads.buffer(.65),paths,plaza,*foot]))
 def plant(x,y):
  pt=Point(x,y)
  if treearea.contains(pt) and all(math.hypot(px-x,py-y)>4.35 for px,py in trees):
   trees.append([round(x,1),round(y,1)])
 for x,y,*_ in d['trees']:plant(x,y)
 for n in range(650):
  if len(trees)>=148:break
  x,y=rng.uniform(-half,half),rng.uniform(-half,half)
  if lawn.contains(Point(x,y)) or road.distance(Point(x,y))<8 or n%5==0:plant(x,y)
 cars=[];lights=[];stripes=[]
 for line in d['routes']:
  if len(line['p'])<2:continue
  L=LineString(line['p'])
  if L.length<14:continue
  for j in range(9,int(L.length)-3,26 if line['kind']=='ped' else 35):
   p=L.interpolate(j);p2=L.interpolate(j+1)
   a=round(math.atan2(p2.y-p.y,p2.x-p.x),3)
   if line['kind']=='car' and roads.contains(p) and all(math.hypot(p.x-x,p.y-y)>14 for x,y,b in cars):
    cars.append([round(p.x,1),round(p.y,1),a])
   elif line['kind']=='ped' and all(math.hypot(p.x-x,p.y-y)>14 for x,y in lights) and not any(f.contains(p) for f in foot):
    lights.append([round(p.x,1),round(p.y,1)])
 for line in d['centerlines']:
  L=LineString(line['p'])
  for j in range(2,int(L.length)-4,7):
   a,b=L.interpolate(j),L.interpolate(j+3)
   if roads.contains(a):stripes.append([round(z,2) for z in [a.x,a.y,b.x,b.y]])
 waves=[]
 if water.area:
  for n in range(560):
   x,y=rng.uniform(-half,half),rng.uniform(-half,half)
   if water.contains(Point(x,y)) and not road.contains(Point(x,y)):waves.append([round(x,1),round(y,1)])
 banks=[[[round(x,2),round(y,2)] for x,y in v.exterior.coords] for v in flat(ground)]
 railings=[]
 if water.area:
  from shapely import line_merge
  for seg in get_parts(line_merge(roads.boundary.intersection(water.buffer(-.2)).difference(sq.exterior.buffer(.25)))):
   if seg.length<2:continue
   pts=list(seg.simplify(.6).coords)
   for a,b in zip(pts,pts[1:]):railings.append([round(j,2) for j in (*a,*b)])
 m=dict(railings=railings,h=half,ground=mesh(ground),banks=banks,roads=mesh(roads),edge=mesh(near),water=mesh(water),side=mesh(paths),park=mesh(lawn),quay=mesh(quay),plots=plots,trees=trees[:154],cars=cars[:14],lights=lights[:29],stripes=stripes,waves=waves,boats=d['boats'],bridge=mesh(bridge),shore=d['shore'])
 print(i,len(plots),len(trees),len(cars),round(bridge.area),plots[:2])
 assert len(plots)==28
 return m
def resort():
 # Original atoll. Meandering, double-sided boardwalks connect all 28 plots
 # without sharing a foundation. Only the outer channels carry boat traffic.
 h=118
 sea=box(-h,-h,h,h)
 main=Polygon([(-103,-85),(-88,-104),(-60,-106),(-35,-99),(-17,-85),(-11,-63),
               (-16,-44),(-10,-31),(-12,0),(-30,9),(-56,-4),(-74,-6),
               (-94,-15),(-105,-39),(-96,-68)])
 cay=Polygon([(52,65),(63,56),(80,60),(92,72),(97,86),(82,91),(56,85),(48,76)])
 beach=main.union(cay).buffer(-7,quad_segs=4).buffer(7,quad_segs=4)
 grass=beach.buffer(-9,quad_segs=2)
 piers=[
  [(-67,-32),(-70,12),(-74,40),(-73,67),(-70,90)],
  [(-39,-73),(11,-66),(37,-70),(66,-66),(89,-60)],
  [(-35,-24),(-12,-8),(-5,8),(17,9),(40,13),(66,10),(88,2)],
  [(-5,8),(-12,45),(-9,61),(-7,85)]
 ]
 plots=[]
 for j,line in enumerate(piers):
  for i,(x,y) in enumerate(line[-(2 if j==3 else 4):]):
   for side in (-1,1):
    u,v=side*(16+(i+j)%3),side*2
    if j in (1,2):u,v=v,u
    plots.append([x+u,y+v,18])
 plots.sort(key=lambda p:math.hypot(*p[:2]))
 assert len(plots)==28
 foot=[box(x-w/2,y-w/2,x+w/2,y+w/2) for x,y,w in plots]
 walk=union_all([LineString(p) for p in piers]).buffer(3)
 for i,p in enumerate(foot):
  assert sea.contains(p) and p.disjoint(walk) and p.disjoint(beach),plots[i]
  assert all(p.distance(q)>2 for q in foot[:i]),plots[i]
 rng=random.Random(159)
 waves=[]
 for _ in range(225):
  x,y=rng.uniform(-h+5,h-6),rng.uniform(-h+4,h-4)
  if beach.distance(Point(x,y))>3:waves.append([round(x,1),round(y,1)])
 trees=[]
 paths=union_all([walk,LineString([(-39,-73),(-67,-32),(-35,-24),(-39,-73)]).buffer(2.1)])
 paths=paths.intersection(beach)
 for _ in range(350):
  x,y=rng.uniform(-110,97),rng.uniform(-111,95)
  p=Point(x,y)
  if grass.contains(p) and paths.distance(p)>3 and p.distance(Point(-48,-44))>15 and all(math.hypot(x-u,y-v)>8 for u,v in trees):
   trees.append([round(x,1),round(y,1)])
 boats=[dict(x=x,y=y,l=l,a=a) for x,y,l,a in [(59,46,14,46),(-105,24,12,15),(28,-35,11,77),(-39,82,7,9)]]
 rings=[mesh(sea.intersection(beach.buffer(r,quad_segs=3))) for r in [39,18,7,1.8]]
 ferry=[[[-118,108],[-42,108],[28,107],[112,106]],[[111,103],[106,55],[109,0],[110,-112]]]
 assert all(p.distance(LineString(line))>3 for line in ferry for p in foot)
 banks=[[[round(x,2),round(y,2)] for x,y in v.exterior.coords] for v in flat(beach)]
 return dict(h=h,ground=mesh(beach),banks=banks,water=mesh(sea),side=mesh(paths),park=mesh(grass),
             plots=plots,trees=trees,waves=waves,boats=boats,piers=piers,rings=rings,ferry=ferry,
             roads=[],edge=[],quay=[],cars=[],lights=[],stripes=[],shore=[])
plans=[prep(i) for i in [0,2,4]]+[resort()]
(root/'src/blocks.json').write_text(json.dumps(plans,separators=(',',':')))

# A street can face another house across the road or lagoon. Keep the graph
# symmetric and available to the simulation even when no canvas is mounted.
def adjacency(plan):
 plots=plan['plots']
 edges=[set() for p in plots]
 for i,(x,y,_) in enumerate(plots):
  near=sorted((math.hypot(x-u,y-v),k) for k,(u,v,_) in enumerate(plots) if k!=i)
  for j,(distance,k) in enumerate(near):
   if j<2 or (j<4 and distance<=35) or {i,k}=={0,1}:
    edges[i].add(k)
    edges[k].add(i)
 return [sorted(group) for group in edges]

config=root/'src/config.js'
marker='// Nearest plots by city, generated by tools/blocks.py.'
prefix,_,rest=config.read_text(encoding='utf8').partition(marker)
suffix=rest.partition('\n];')[2] or '\n'
rows=[json.dumps(adjacency(plan),separators=(',',':')) for plan in plans]
config.write_text(prefix.rstrip()+'\n'+marker+'\nconst ADJ13=[\n '+',\n '.join(rows)+'\n];'+suffix,encoding='utf8')
