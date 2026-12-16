FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY index.html pondeli.html games.js noc.js style.css fullscreen.js fullscreen.css sw.js app.webmanifest icon-192.png icon-512.png /srv/creepygames/
USER 101:101
EXPOSE 8080
ENTRYPOINT ["nginx","-g","daemon off;"]
