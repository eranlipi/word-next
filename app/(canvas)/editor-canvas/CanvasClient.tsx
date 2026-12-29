'use client'
import { Canvas } from '@word-next/core/canvas'
import { components } from '@/blocks/registry.components'

export const CanvasClient = (props: { values: Record<string, string>; loaderBlocks: string[] }) => <Canvas components={components} {...props} />
