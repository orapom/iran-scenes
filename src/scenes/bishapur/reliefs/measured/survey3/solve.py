import pycolmap,sys,os,time,shutil,json,numpy as np
t=time.time(); out=sys.argv[1]
mo=pycolmap.FeatureMatchingOptions(); mo.num_threads=6; mo.guided_matching=False
pycolmap.match_exhaustive('db.db',matching_options=mo,device=pycolmap.Device.cpu); print('matched',time.time()-t,flush=True)
po=pycolmap.IncrementalPipelineOptions(); po.num_threads=6; po.min_num_matches=20; po.ba_refine_extra_params=True; po.ba_refine_principal_point=False
shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
m=pycolmap.incremental_mapping('db.db','im',out,options=po); print('mapped',time.time()-t)
for i,r in m.items(): print('MODEL',i,r.num_reg_images(),r.num_points3D(),'err %.2f'%r.compute_mean_reprojection_error(),'track %.1f'%r.compute_mean_track_length()); print(sorted(im.name[:-4] for im in r.images.values() if im.has_pose))
