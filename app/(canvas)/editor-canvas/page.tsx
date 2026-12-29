import { canvasProps } from '@word-next/core/site'
import { loaders } from '@/blocks/registry.loaders'
import { CanvasClient } from './CanvasClient'

export default async function CanvasPage() {
  const { values, loaderBlocks } = await canvasProps(loaders)
  return <CanvasClient values={values} loaderBlocks={loaderBlocks} />
}
