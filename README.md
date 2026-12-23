# Blog pessoal

Blog pessoal com leitura pública e área de escrita privada. O nome e o visual são provisórios.

A versão online é hospedada pelo GitHub Pages e guarda os textos no Cloud Firestore de um projeto pessoal do Firebase. O acesso à escrita usa e-mail e senha do usuário criado no Firebase Authentication; as regras permitem que qualquer pessoa leia os posts publicados e somente o proprietário leia rascunhos ou altere textos. A configuração web do Firebase identifica o projeto e é pública; a proteção dos dados depende das regras e da autenticação.

O editor permite criar rascunhos, publicar, editar e excluir textos, com tags livres separadas por vírgula. As tags de rascunhos não aparecem nos filtros públicos. As datas são apresentadas no horário de São Paulo. É possível definir data e hora de publicação: o post fica visível ao publicar, inclusive se a data escolhida for futura.

## Desenvolvimento

Requer Node.js 22.13 ou mais recente.

```sh
npm ci
npm run build
npm run preview
```

O build para o GitHub Pages fica em `dist/`. O código-fonte fica no repositório público `blog-pessoal`, e o GitHub Actions publica os arquivos gerados no GitHub Pages. Alterações nos textos feitos pelo editor online aparecem diretamente pelo Firebase; alterações no código precisam de um novo build e publicação. Antes de publicar mudanças, confira o resultado local e as regras do Firebase.

## Banco local anterior

A versão inicial continua executável com `npm start`, usando `data/blog.sqlite`. Esse banco é independente do Firestore online: alterações locais não sincronizam automaticamente com o site. `data/` e `.gcloud/` são privados e ignorados pelo Git. Faça cópias de segurança do banco local com o servidor parado; as cópias também contêm dados privados.

Para migração inicial, `node scripts/import-local.cjs --dry-run` conta os textos sem modificá-los. A importação real exige acesso administrativo ao projeto pessoal e regras verificadas; ela usa uma única operação com proteção contra sobrescrever documentos existentes.
