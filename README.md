# Arthur Tosi

Escrevo sobre o que vou pensando e entendendo do mundo. Às vezes em português, às vezes em inglês. [Ler o blog](https://arthurtosi.github.io/).

## Rodar por aqui

Com Node.js 22.13 ou mais recente:

```sh
npm ci
npm run build
npm run preview
```

Essa prévia usa o mesmo Firebase do site. Para experimentar o editor com um banco separado no seu computador, use `npm start`. Os textos dessa versão ficam em `data/blog.sqlite`.

## Como publico

Escrevo direto no blog. Os textos ficam no Firestore, e só eu tenho acesso aos rascunhos. Quando mudo o código, o GitHub Actions publica o site pelo GitHub Pages a partir da branch `main`. Se uma mudança depender de novas regras do Firestore, publico as regras primeiro.

Para fazer backup do banco local, paro o servidor antes de copiar o arquivo. A pasta `data/` e as credenciais em `.gcloud/` ficam fora do Git. Para conferir quantos textos entrariam numa migração, uso `node scripts/import-local.cjs --dry-run`.
