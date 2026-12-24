"""Rebuild game meshes from the shipped OpenStreetMap district snapshots. Requires Shapely 2.1+."""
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
 space=union_all(blocks)
 # Prefer building sites nearest an access road and center, fit full square foundations.
 options=[];plots=[];foot=[]
 for w in [22,19,16,14]:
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
 trees=[];treearea=ground.difference(union_all([roads.buffer(.65),paths,*foot]))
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
 assert len(plots)>=8
 return m
(root/'src/blocks.json').write_text(json.dumps([prep(i) for i in range(5)],separators=(',',':')))

