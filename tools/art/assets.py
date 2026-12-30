import json,shutil,glob,os
D='../../assets/act2/'
m=json.load(open('pack/meta.json')); m['people']=json.load(open('pack/people.json'))
json.dump(m,open(D+'act2.json','w'),separators=(',',':'))
A2='miedzno_day miedzno_night miedzno_objects_day miedzno_objects_night miedzno_eye people_day people_night room_lamphouse room_lamphouse_items room_ladder room_ladder_items room_office room_office_items portraits road_day road_night'.split()
for f in A2: shutil.copy(f'pack/{f}.png',D)
for f in os.listdir(D):
    if f!='act2.json' and f[:-4] not in A2: os.remove(D+f)   # nothing of Act 1 in here
print(sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'KB',len(os.listdir(D)),'files')
