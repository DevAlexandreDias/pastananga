import type { Bairro, BairroSlug } from './types'
import { cidade } from './photos'

/**
 * Descrições baseadas em características públicas e estáveis de cada bairro.
 * Sem estimativas de valorização, preços médios ou distâncias.
 * Coordenadas: centro aproximado do bairro (uso exclusivo para mapa).
 */
export const bairros: Bairro[] = [
  {
    slug: 'tambau',
    nome: 'Tambaú',
    resumo: 'A orla urbana, com calçadão, comércio e vida à beira-mar.',
    descricao:
      'Coração da orla de João Pessoa. Reúne calçadão, quiosques, restaurantes e o Mercado de Artesanato Paraibano, além do Hotel Tambaú, marco da arquitetura moderna da cidade. É também onde fica o escritório da PruMar.',
    destaques: ['Hotel Tambaú', 'Mercado de Artesanato', 'Calçadão da orla'],
    foto: cidade.tambau,
    coordenadas: { lat: -7.116, lng: -34.824 },
  },
  {
    slug: 'cabo-branco',
    nome: 'Cabo Branco',
    resumo: 'Calçadão, ciclovia e o encontro da cidade com a falésia.',
    descricao:
      'Orla contínua com calçadão e ciclovia, que segue até a falésia do Cabo Branco. Fica perto da Ponta do Seixas, o ponto mais oriental das Américas, e da Estação Cabo Branco, projeto de Oscar Niemeyer.',
    destaques: ['Farol do Cabo Branco', 'Estação Cabo Branco', 'Ponta do Seixas'],
    foto: cidade.caboBranco,
    coordenadas: { lat: -7.129, lng: -34.8235 },
  },
  {
    slug: 'manaira',
    nome: 'Manaíra',
    resumo: 'Orla, serviços e comércio a poucos passos de casa.',
    descricao:
      'Bairro residencial e comercial ao norte de Tambaú. Combina faixa de praia, ruas de serviços e o Manaíra Shopping, com rotina prática para quem quer resolver tudo por perto.',
    destaques: ['Manaíra Shopping', 'Orla de Manaíra', 'Comércio e serviços'],
    foto: cidade.manaira,
    coordenadas: { lat: -7.1005, lng: -34.83 },
  },
  {
    slug: 'bessa',
    nome: 'Bessa',
    resumo: 'Ritmo residencial e praia mais reservada, ao norte da orla.',
    descricao:
      'Na porção norte da orla da capital, perto do limite com Cabedelo. Tem perfil mais residencial, com ruas tranquilas, casas e prédios baixos próximos à praia.',
    destaques: ['Praia do Bessa', 'Ruas residenciais', 'Vizinho de Intermares'],
    foto: cidade.praia,
    coordenadas: { lat: -7.073, lng: -34.833 },
  },
  {
    slug: 'altiplano',
    nome: 'Altiplano',
    resumo: 'Edifícios altos e vistas amplas, ao lado do Cabo Branco.',
    descricao:
      'Área em platô vizinha ao Cabo Branco, conhecida pelos edifícios residenciais altos e pelas vistas abertas da cidade e do mar. Fica a poucos minutos da orla.',
    destaques: ['Edifícios residenciais altos', 'Vistas do platô', 'Vizinho do Cabo Branco'],
    foto: cidade.agua,
    coordenadas: { lat: -7.131, lng: -34.835 },
  },
]

export const bairroPorSlug = Object.fromEntries(bairros.map((b) => [b.slug, b])) as Record<
  BairroSlug,
  Bairro
>
