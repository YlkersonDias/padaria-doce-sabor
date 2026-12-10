import precos from '../../supabase/functions/_shared/precos.json';

export type CategoriaId = 'paes' | 'lanches' | 'salgados' | 'doces' | 'bebidas' | 'variados';

type ProdutoBase = { id: string; nome: string; descricao: string; preco: number; imagem: string; promocao?: string };
type ProdutoSimples = ProdutoBase & { tipo: 'simples' };
type ProdutoLanche = ProdutoBase & { tipo: 'lanche'; paoDisponiveis: string[] };
type ProdutoSuco = ProdutoBase & { tipo: 'suco' };
/** Produto em que o cliente escolhe uma opção da lista, como o sabor do refrigerante. */
type ProdutoSabor = ProdutoBase & { tipo: 'sabor'; rotulo: string; opcoes: string[] };
type ProdutoSemCategoria = ProdutoSimples | ProdutoLanche | ProdutoSuco | ProdutoSabor;
export type Produto = ProdutoSemCategoria & { categoria: CategoriaId };

export const categorias: { id: CategoriaId; nome: string; descricao: string }[] = [
  { id: 'paes', nome: 'Pães', descricao: 'Saem do forno quatro vezes por dia.' },
  { id: 'lanches', nome: 'Lanches naturais', descricao: 'Escolha o pão e diga se quer tirar algum ingrediente.' },
  { id: 'salgados', nome: 'Salgados quentes', descricao: 'Fritos e assados ao longo do dia.' },
  { id: 'doces', nome: 'Doces e bolos', descricao: 'Para o café da tarde ou para levar para casa.' },
  { id: 'bebidas', nome: 'Bebidas', descricao: 'Sucos naturais feitos na hora, refrigerantes e cerveja gelada. Venda de bebida alcoólica proibida para menores de 18 anos.' },
  { id: 'variados', nome: 'Variados', descricao: 'O que mais você precisa levar para casa.' },
];

const naCategoria = (categoria: CategoriaId, itens: ProdutoSemCategoria[]): Produto[] =>
  itens.map((p) => ({ ...p, categoria }));

const P = (id: string, nome: string, descricao: string, preco: number, imagem: string, promocao?: string): ProdutoSimples => ({ id, nome, descricao, preco, imagem, tipo: 'simples', promocao });
const L = (id: string, nome: string, descricao: string, preco: number, imagem: string, paoDisponiveis: string[]): ProdutoLanche => ({ id, nome, descricao, preco, imagem, tipo: 'lanche', paoDisponiveis });
const S = (id: string, nome: string, descricao: string, preco: number, imagem: string): ProdutoSuco => ({ id, nome, descricao, preco, imagem, tipo: 'suco' });

/** Preço vem de precos.json, o mesmo arquivo que o servidor usa para calcular o total do Pix. */
const preco = (id: string) => {
  const valor = (precos as Record<string, number>)[id];
  if (valor === undefined) throw new Error('Produto sem preço em precos.json: ' + id);
  return valor;
};

const O = (id: string, nome: string, descricao: string, preco: number, imagem: string, rotulo: string, opcoes: string[]): ProdutoSabor => ({ id, nome, descricao, preco, imagem, tipo: 'sabor', rotulo, opcoes });

const img = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&h=650&w=940`;
const SABORES_REFRI = ['Cola', 'Guaraná', 'Laranja', 'Limão'];

const PAO_INTEGRAL = ['Francês', 'Integral', 'Sírio', 'Australiano'];

export const produtos: Produto[] = [
  ...naCategoria('paes', [
  P('pao-frances', 'Pão Francês', 'Casquinha crocante e miolo macio, saindo do forno. Vendido por unidade.', preco('pao-frances'), 'https://images.pexels.com/photos/31923103/pexels-photo-31923103.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'Fornada fresca'),
  P('pao-queijo', 'Pão de Queijo', 'Mineirinho, quentinho e puxa-puxa, feito com queijo canastra.', preco('pao-queijo'), 'https://images.pexels.com/photos/38598140/pexels-photo-38598140.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  P('pao-doce', 'Pão Doce', 'Massa fofinha assada na hora, perfeito para o café da tarde.', preco('pao-doce'), 'https://images.pexels.com/photos/19859289/pexels-photo-19859289.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  P('broa', 'Broa de Milho', 'Receita da vovó com fubá cremoso e toque de erva-doce.', preco('broa'), 'https://images.pexels.com/photos/16157286/pexels-photo-16157286.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ]),
  ...naCategoria('lanches', [
  L('lanche-peru', 'Peito de Peru', 'Alface crocante, tomate, queijo e maionese leve da casa.', preco('lanche-peru'), 'https://images.pexels.com/photos/34100503/pexels-photo-34100503.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', PAO_INTEGRAL),
  L('lanche-frango', 'Maionese de Frango', 'Frango desfiado temperado com maionese cremosa e milho.', preco('lanche-frango'), 'https://images.pexels.com/photos/7596517/pexels-photo-7596517.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', PAO_INTEGRAL),
  L('lanche-salame', 'Salame', 'Salame fatiado, queijo mussarela e orégano.', preco('lanche-salame'), 'https://images.pexels.com/photos/28396797/pexels-photo-28396797.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', PAO_INTEGRAL),
  L('lanche-presunto', 'Presunto e Queijo', 'Clássico presunto e mussarela com manteiga no pão.', preco('lanche-presunto'), 'https://images.pexels.com/photos/40475792/pexels-photo-40475792.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', PAO_INTEGRAL),
  ]),
  ...naCategoria('salgados', [
  P('coxinha', 'Coxinha de Frango', 'Cremosa por dentro, crocante por fora. Frango temperado e caprichado.', preco('coxinha'), 'https://images.pexels.com/photos/33938859/pexels-photo-33938859.png?auto=compress&cs=tinysrgb&h=650&w=940'),
  P('esfiha', 'Esfiha de Carne', 'Carne moída temperada com limão e especiarias, massa macia.', preco('esfiha'), 'https://images.pexels.com/photos/38504196/pexels-photo-38504196.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  P('pastel', 'Pastel Assado', 'Assado na hora, recheio suculento e massa leve.', preco('pastel'), 'https://images.pexels.com/photos/30771118/pexels-photo-30771118.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  P('enroladinho', 'Enroladinho de Salsicha', 'Massa caseira dourada com salsicha de primeira.', preco('enroladinho'), 'https://images.pexels.com/photos/12777773/pexels-photo-12777773.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ]),
  ...naCategoria('doces', [
  P('bolo-cenoura', 'Bolo de Cenoura com Chocolate', 'Massa fofinha com cobertura generosa de brigadeiro.', preco('bolo-cenoura'), 'https://images.pexels.com/photos/10249461/pexels-photo-10249461.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  P('sonho', 'Sonho de Creme', 'Recheado com creme de baunilha, açúcar e canela.', preco('sonho'), 'https://images.pexels.com/photos/32081488/pexels-photo-32081488.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'Quentinho'),
  P('brigadeiro', 'Brigadeiro', 'Brigadeiro de rolinho coberto com granulado belga.', preco('brigadeiro'), 'https://images.pexels.com/photos/27850066/pexels-photo-27850066.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  P('torta', 'Fatia de Torta', 'Torta do dia: pergunte o sabor de hoje na padaria.', preco('torta'), 'https://images.pexels.com/photos/1282279/pexels-photo-1282279.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ]),
  ...naCategoria('bebidas', [
  S('suco-laranja', 'Suco de Laranja', 'Copo de 500 ml. Laranjas frescas espremidas na hora.', preco('suco-laranja'), 'https://images.pexels.com/photos/14510445/pexels-photo-14510445.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  S('suco-acerola', 'Suco de Acerola', 'Copo de 500 ml. Polpa de acerola, rica em vitamina C.', preco('suco-acerola'), 'https://images.pexels.com/photos/34303584/pexels-photo-34303584.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  S('suco-morango', 'Suco de Morango', 'Copo de 500 ml. Polpa de morango cremosa e refrescante.', preco('suco-morango'), 'https://images.pexels.com/photos/2479242/pexels-photo-2479242.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  S('suco-maracuja', 'Suco de Maracujá', 'Copo de 500 ml. Polpa de maracujá azedinha no ponto.', preco('suco-maracuja'), 'https://images.pexels.com/photos/17612801/pexels-photo-17612801.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  S('suco-abacaxi', 'Abacaxi com Hortelã', 'Copo de 500 ml. Refrescante, com folhas de hortelã fresca.', preco('suco-abacaxi'), 'https://images.pexels.com/photos/5668261/pexels-photo-5668261.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  O('refri-lata', 'Refrigerante em lata', 'Lata de 350 ml, gelada.', preco('refri-lata'), img(6920721), 'Sabor', SABORES_REFRI),
  O('refri-2l', 'Refrigerante 2 litros', 'Garrafa para dividir com a família.', preco('refri-2l'), img(17145951), 'Sabor', SABORES_REFRI),
  O('cerveja-lata', 'Cerveja em lata', 'Lata de 350 ml, trincando de gelada. Só para maiores de 18 anos.', preco('cerveja-lata'), img(5532849), 'Tipo', ['Pilsen', 'Puro malte']),
  O('cerveja-long-neck', 'Cerveja long neck', 'Garrafa de 355 ml, gelada. Só para maiores de 18 anos.', preco('cerveja-long-neck'), img(5537952), 'Tipo', ['Pilsen', 'Puro malte']),
  ]),
  ...naCategoria('variados', [
  P('ovos', 'Ovos', 'Bandeja com 12 ovos brancos.', preco('ovos'), img(7034135)),
  P('manteiga', 'Manteiga', 'Pote de 200 g, com sal.', preco('manteiga'), img(7966386)),
  P('queijo-minas', 'Queijo minas frescal', 'Peça de cerca de 500 g, fresquinha.', preco('queijo-minas'), img(39009422)),
  ]),
];

export const formatarPreco = (v: number) => `R$ ${v.toFixed(2).replace('.', ',')}`;
