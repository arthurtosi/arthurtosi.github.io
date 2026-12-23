# Blog pessoal

Blog pessoal com leitura pública e área de escrita privada. O nome e o visual são provisórios.

A versão online é hospedada pelo GitHub Pages e guarda os textos no Cloud Firestore de um projeto pessoal do Firebase. O acesso à escrita usa e-mail e senha do usuário criado no Firebase Authentication; as regras permitem que qualquer pessoa leia os posts publicados e somente o proprietário leia rascunhos ou altere textos. A configuração web do Firebase identifica o projeto e é pública; a proteção dos dados depende das regras e da autenticação.

O editor permite criar rascunhos, publicar, editar e excluir textos, com tags livres separadas por vírgula. As tags de rascunhos não aparecem nos filtros públicos. As datas são apresentadas no horário de São Paulo. É possível definir data e hora de publicação: o post fica visível ao publicar, inclusive se a data escolhida for futura.

O leitor pode escolher português ou inglês no topo da página. Cada texto pode ter uma ou ambas as versões, escritas manualmente no mesmo editor; data e tags são compartilhadas. Quando a versão escolhida não existe, o blog mostra a disponível e avisa em que idioma ela está. Textos anteriores são interpretados como inglês, sem alterar os dados existentes.

## Desenvolvimento

Requer Node.js 22.13 ou mais recente.

```sh
npm ci
npm run build
npm run preview
```

O build para o GitHub Pages fica em `dist/`, preparado para a raiz do domínio. O repositório `arthurtosi.github.io` publica o blog em `https://arthurtosi.github.io/`. Alterações nos textos feitos pelo editor online aparecem diretamente pelo Firebase; alterações no código precisam de um novo build e publicação. Antes de publicar mudanças, confira o resultado local e as regras do Firebase.

As regras do Firestore impedem que uma versão antiga do editor remova as traduções já salvas. Ao alterar essas regras, publique-as antes do código que depender delas.

## Banco local anterior

A versão inicial continua executável com `npm start`, usando `data/blog.sqlite`. Esse banco é independente do Firestore online: alterações locais não sincronizam automaticamente com o site. `data/` e `.gcloud/` são privados e ignorados pelo Git. Faça cópias de segurança do banco local com o servidor parado; as cópias também contêm dados privados.

Para migração inicial, `node scripts/import-local.cjs --dry-run` conta os textos sem modificá-los. A importação real exige acesso administrativo ao projeto pessoal e regras verificadas; ela usa uma única operação com proteção contra sobrescrever documentos existentes.
