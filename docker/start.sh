docker stop $(docker ps -a -q)
docker-compose up --build --scale app=1
