dest_dir=/data/app/mobile/current
user="webrtc"
stop_pm2="pm2 stop Mobile"
delete_pm2="pm2 delete Mobile"
restart_pm2="pm2 startOrRestart ecosystem.config.js --only Mobile"
scale_pm2="pm2 scale Mobile 8"

for dest_server in app1301.vc app1302.vc app1303.vc
do
echo "$dest_server start"
ssh $user@$dest_server "cd $dest_dir && $stop_pm2 && $delete_pm2 && $restart_pm2 && $scale_pm2"
echo "$dest_server end"
done