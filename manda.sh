set -e
R=/home/claude/iphone-repo; U=$(git -C /home/claude/cuponsdocampbell.github.io remote get-url origin)
[ -d $R ] || { git init -q -b iphone $R; git -C $R remote add origin "$U"; git -C $R config user.name "$(git -C /home/claude/cuponsdocampbell.github.io config user.name)"; git -C $R config user.email "$(git -C /home/claude/cuponsdocampbell.github.io config user.email)"; }
cd $R; find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +; cp -r /home/claude/iphone-teste/. .; git add -A; git commit -qm "${1:-Teste no iPhone}" || true; git push -q origin iphone; git log -1 --format='%h %s'
