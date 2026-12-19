# Blog pessoal

Uma primeira versão local do blog: leitura de posts, editor básico, rascunhos, publicação, edição e exclusão. O nome e o visual são provisórios.

No editor, o campo **Tags** é opcional: escreva os assuntos separados por vírgulas. Um texto pode ter várias tags, que podem ser escolhidas livremente. Na página inicial, os filtros aparecem conforme as tags utilizadas por textos publicados; as tags de rascunhos não aparecem para leitores. A data e a hora de publicação e de última edição são exibidas no horário de São Paulo.

## Executar no Mac

É necessário Node.js 22.13 ou mais recente. No Terminal:

```sh
cd "/Users/Arthur/Developer/Pessoal/blog-pessoal"
npm install
npm start
```

Abra http://127.0.0.1:4173. Em **Área de escrita**, crie uma senha de pelo menos 10 caracteres no primeiro acesso. Guarde-a; não há recuperação automática de senha nesta versão. Para encerrar o servidor, pressione `Control + C` no Terminal.

Os textos e a senha protegida por hash ficam no banco `data/blog.sqlite` neste computador. Faça cópias de segurança da pasta `data` com o servidor parado. Essa pasta não deve ser enviada ao GitHub, pois contém textos privados e dados de acesso.

O banco local registra a versão da estrutura e aplica atualizações incrementais ao iniciar, preservando os posts existentes. Antes de uma atualização do banco, faça uma cópia de segurança; a cópia criada antes da inclusão das tags fica em `data/backups/`. Cópias também contêm textos privados e dados de acesso.

## Limites desta etapa

O servidor escuta apenas no próprio computador. Esta versão não está publicada nem preparada para exposição à internet: antes de publicar, será necessário escolher hospedagem e armazenamento persistente, configurar acesso seguro e revisar sessões, credenciais e proteção do serviço. GitHub Pages, por exemplo, pode servir a interface, mas o editor precisa de um serviço de dados e autenticação separado.
