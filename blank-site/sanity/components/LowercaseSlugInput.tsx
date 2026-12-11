import React, {useCallback} from 'react'
import {SlugInputProps, PatchEvent, set} from 'sanity'

export function LowercaseSlugInput(props: SlugInputProps) {
  const {onChange} = props

  const handleChange = useCallback(
    (event: PatchEvent | any) => {
      // Handle PatchEvent arrays emitted by Sanity's default SlugInput
      if (event?.patches) {
        const lowercasedPatches = event.patches.map((patch: any) => {
          if (patch.type === 'set' && typeof patch.value === 'string') {
            return set(patch.value.toLowerCase(), patch.path)
          }
          if (
            patch.type === 'set' &&
            typeof patch.value === 'object' &&
            typeof patch.value?.current === 'string'
          ) {
            return set(
              {...patch.value, current: patch.value.current.toLowerCase()},
              patch.path,
            )
          }
          return patch
        })
        onChange(PatchEvent.from(lowercasedPatches))
        return
      }

      onChange(event)
    },
    [onChange],
  )

  return props.renderDefault({
    ...props,
    onChange: handleChange,
  })
}
