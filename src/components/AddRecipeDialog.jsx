import { useRef, useState } from 'react'
import { normalizeUrl, splitLines } from '../helpers.js'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export function AddRecipeDialog({ onClose, onSave, initialData, saving }) {
  const [title, setTitle] = useState(initialData?.title || '')
  const [sourceUrl, setSourceUrl] = useState(initialData?.sourceUrl || '')
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '')
  const [ingredients, setIngredients] = useState(
    Array.isArray(initialData?.ingredients) ? initialData.ingredients.join('\n') : ''
  )
  const [preparation, setPreparation] = useState(initialData?.preparation || '')
  const [titleError, setTitleError] = useState('')
  const titleRef = useRef(null)
  const isEditing = Boolean(initialData)

  const linkValue = sourceUrl.trim()
  const linkInvalid = linkValue.length > 0 && !normalizeUrl(linkValue)

  function handleSubmit(event) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setTitleError('Введите название')
      titleRef.current?.focus()
      return
    }

    const normalizedLink = normalizeUrl(linkValue)

    onSave({
      title: cleanTitle,
      sourceUrl: linkValue ? normalizedLink || linkValue : null,
      imageUrl: normalizeUrl(imageUrl),
      ingredients: splitLines(ingredients),
      preparation: preparation.trim(),
    })
  }

  return (
    <form className="sheet" onSubmit={handleSubmit} noValidate>
      <div className="sheet-head">
        <h2 id="add-title">{isEditing ? 'Редактировать рецепт' : 'Новый рецепт'}</h2>
      </div>

      <div className="sheet-body">
        <div className="field">
          <label htmlFor="recipe-title">
            Название <span className="req">*</span>
          </label>
          <Input
            id="recipe-title"
            ref={titleRef}
            type="text"
            value={title}
            autoFocus
            placeholder="Например: паста с томатами"
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? 'recipe-title-error' : undefined}
            onChange={(event) => {
              setTitle(event.target.value)
              if (titleError) setTitleError('')
            }}
          />
          {titleError ? (
            <p className="field-error" id="recipe-title-error">
              {titleError}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="recipe-link">Ссылка на оригинал</label>
          <Input
            id="recipe-link"
            type="url"
            inputMode="url"
            value={sourceUrl}
            placeholder="https://www.tiktok.com/@user/video/…"
            onChange={(event) => setSourceUrl(event.target.value)}
          />
          {linkInvalid ? (
            <p className="field-hint field-hint--warn">Ссылка не распознана — сохраним как есть.</p>
          ) : (
            <p className="field-hint">Ссылка сохраняется как есть; домен будет показан в карточке.</p>
          )}
        </div>

        <div className="field">
          <label htmlFor="recipe-image">Фото по ссылке</label>
          <Input
            id="recipe-image"
            type="url"
            inputMode="url"
            value={imageUrl}
            placeholder="https://…/photo.jpg"
            onChange={(event) => setImageUrl(event.target.value)}
          />
          <p className="field-hint">Только ссылка на картинку. Если она не откроется, покажем заглушку.</p>
        </div>

        <div className="field">
          <label htmlFor="recipe-ingredients">Ингредиенты</label>
          <Textarea
            id="recipe-ingredients"
            value={ingredients}
            rows={4}
            placeholder={'Каждый ингредиент с новой строки\nпомидоры\nчеснок'}
            onChange={(event) => setIngredients(event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="recipe-preparation">Рецепт</label>
          <Textarea
            id="recipe-preparation"
            value={preparation}
            rows={5}
            placeholder="Опишите рецепт — каждый абзац с новой строки"
            onChange={(event) => setPreparation(event.target.value)}
          />
        </div>

        <div className="sheet-actions">
          <Button variant="outline" type="button" onClick={onClose} disabled={saving}>
            Отмена
          </Button>
          <Button variant="default" type="submit" disabled={saving}>
            {saving ? 'Сохраняю…' : isEditing ? 'Сохранить изменения' : 'Сохранить'}
          </Button>
        </div>
      </div>
    </form>
  )
}
