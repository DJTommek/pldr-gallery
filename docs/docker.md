# Docker
Docker is fully supported, yay!

`docker stop <your container>` will gracefully end everything and stop the server.

## Health check

Docker checks `/api/ping` inside the container every 30 seconds using the HTTP or
HTTPS port from the gallery configuration. The check expects a successful JSON
response with the gallery uptime. Three consecutive failures after the 30-second
startup period mark the container unhealthy.

For galleries with anonymous access to the root directory, add
`-e PLDR_HEALTHCHECK_STRUCTURE=true` to `docker run` to also check the database-backed
directory listing with a limit of one item. Leave this disabled for private
galleries because the check does not send login credentials.

Run `docker inspect --format '{{json .State.Health}}' pldr-gallery-production`
to see the status and recent results.

## Production 
### Build 
```
docker build \
 -t djtommek/pldr-gallery:master \ 
 https://github.com/DJTommek/pldr-gallery.git
```
### Run
```
docker run \
 -d \
 --name pldr-gallery-production \
 -p 3000:3000 \
 -v /var/www/nodejs/pldr-gallery/production/docker-data/:/app/data \
 -v /srv/photos/:/app/demo \
 --restart unless-stopped \
 djtommek/pldr-gallery:master
```
Notes:
- mounting `data/` folder to your local machine is not necessary, but it allows you to easily manage local config and view logs
    - if you do so, don't forget to create local config in `/var/www/nodejs/pldr-gallery/production/docker/data/config.local.js` 
- don't forget to mount your photos, videos, etc. (in production example it is in `/srv/photos`) 
- if you are using HTTPS server, don't forget to expose both ports: `-p 3000-3001:3000-3001` or whatever is in your local config

## Development
Using development branch
### Build 
```
docker build \
 -t djtommek/pldr-gallery:development \
 https://github.com/DJTommek/pldr-gallery.git#development
```
### Run
```
docker run \
 -d \
 --name pldr-gallery-development \
 -p 3005:3000 \
 -v /var/www/nodejs/pldr-gallery/development/docker-data/:/app/data \
 djtommek/pldr-gallery:development
```
