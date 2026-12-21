#!/bin/sh
# Публикует dist в ветку gh-pages того же репозитория. Исходники в main не трогает.
set -eu
remote=$(git remote get-url origin)
rev=$(git rev-parse --short HEAD)
email=$(git config user.email)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp -R dist/. "$tmp"
touch "$tmp/.nojekyll"
cd "$tmp"
git init -q -b gh-pages
git add -A
git -c user.email="$email" commit -q -m "Публикация $rev"
git push -f "$remote" gh-pages
