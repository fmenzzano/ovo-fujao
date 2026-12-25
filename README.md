# Ovo Fujão

Jogo 3D para celular: roube o ovo, fuja do chefe, leve para a base e choque seu bicho.

**Jogar:** https://fmenzzano.github.io/ovo-fujao/

- 10 áreas, cada uma com um chefe e golpes próprios. Cada área pede uma velocidade mínima.
- 40 bichos em 4 raridades, com versão de ouro. Eles rendem dinheiro o tempo todo.
- Esteira para ganhar velocidade e 10 trilhas que multiplicam esse ganho.
- Atributos: dinheiro, sorte, esteira e ninhos.

Controles: arraste o dedo na tela. No computador, WASD ou setas, e espaço na esteira.

## Rodar no computador

`node servidor.js` e abra http://localhost:5181

## Arquivos

- `js/dados.js`: áreas, chefes, bichos, preços e chances (é aqui que se ajusta a dificuldade)
- `js/modelos.js`: bichos, chefes e personagem
- `js/mundo.js`: cenário
- `js/jogo.js`: regras, telas e controles
