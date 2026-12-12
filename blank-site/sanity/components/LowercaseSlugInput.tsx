import {useCallback} from 'react'
import {SlugInputProps, PatchEvent, FormPatch, set} from 'sanity'

export function LowercaseSlugInput(props: SlugInputProps) {
  const {onChange} = props

  const handleChange = useCallback(
    (event: PatchEvent | FormPatch | FormPatch[]) => {
      // Normalize any patch format into a strongly-typed PatchEvent
      const patchEvent = PatchEvent.from(event)

      const lowercasedPatches = patchEvent.patches.map((patch: FormPatch) => {
        if (patch.type === 'set' && typeof patch.value === 'string') {
          return set(patch.value.toLowerCase(), patch.path)
        }
        if (
          patch.type === 'set' &&
          typeof patch.value === 'object' &&
          patch.value !== null &&
          'current' in patch.value &&
          typeof patch.value.current === 'string'
        ) {
          return set(
            {...patch.value, current: patch.value.current.toLowerCase()},
            patch.path,
          )
        }
        return patch
      })

      onChange(PatchEvent.from(lowercasedPatches))
    },
    [onChange],
  )

  return props.renderDefault({
    ...props,
    onChange: handleChange,
  })
}
