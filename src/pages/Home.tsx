import { Hero } from '../components/home/Hero'
import { SecaoBusca } from '../components/home/SecaoBusca'
import { Destaques } from '../components/home/Destaques'
import { Arquitetura } from '../components/home/Arquitetura'
import { Bairros } from '../components/home/Bairros'
import { Chamada, SobreResumo } from '../components/home/Sobre'
import { usePagina } from '../hooks/usePagina'

export default function Home() {
  usePagina('PruMar Negócios Imobiliários | Imóveis em João Pessoa')
  return (
    <>
      <Hero />
      <SecaoBusca />
      <Destaques />
      <Arquitetura />
      <Bairros />
      <SobreResumo />
      <Chamada />
    </>
  )
}
