git config user.name "Cupons do Campbell"; git config user.email "372320948+cuponsdoCampbell@users.noreply.github.com"
git checkout --orphan $1 && git rm -rqf --cached . && git add -f saida && git commit -qm "Teste de $GITHUB_SHA" && git push -qf origin $1
