import pycolmap,sys,os,time
R='../../refs/raw/'; os.makedirs('im',exist_ok=True); t=time.time(); K=sys.argv[1:]
for k in K:
    s=f'big/{k}.jpg' if os.path.exists(f'big/{k}.jpg') else R+k+'.jpg'
    if not os.path.exists(f'im/{k}.jpg'): os.symlink(os.path.abspath(s),f'im/{k}.jpg')
eo=pycolmap.FeatureExtractionOptions(); eo.max_image_size=3200; eo.num_threads=5; eo.sift.max_num_features=12000; eo.sift.peak_threshold=.004
ro=pycolmap.ImageReaderOptions(); ro.camera_model='SIMPLE_RADIAL'
pycolmap.extract_features('db.db','im',image_names=[k+'.jpg' for k in K],camera_mode=pycolmap.CameraMode.PER_IMAGE,reader_options=ro,extraction_options=eo,device=pycolmap.Device.cpu); print('features',len(K),time.time()-t,flush=True)
