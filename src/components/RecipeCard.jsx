import { useState } from 'react'
import { formatDateTime, normalizeUrl, getDomain } from '../helpers.js'
import { ArchiveIcon, CloseIcon, HeartIcon, SourceBadge, Thumbnail, EditIcon, LinkIcon } from './ui.jsx'
import { Button } from '@/components/ui/button'
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"

export function RecipeCard({ recipe, onClose, onToggleFavorite, onAddComment, onArchive, onRestore, onEdit }) {
  const [comment, setComment] = useState('')
  const [askingArchive, setAskingArchive] = useState(false)
  const [archiveReason, setArchiveReason] = useState('')

  const link = normalizeUrl(recipe.sourceUrl)
  const domain = getDomain(recipe.sourceUrl)
  const comments = [...recipe.comments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
  const preparationText = typeof recipe.preparation === 'string' ? recipe.preparation : (recipe.preparation?.text ?? '')
  const hasPreparation = typeof recipe.preparation === 'string' ? recipe.preparation.trim() !== '' : (recipe.preparation?.mode === 'steps' ? (recipe.preparation?.steps?.length ?? 0) > 0 : preparationText.trim() !== '')

  function handleAddComment(event) {
    event.preventDefault()
    const text = comment.trim()
    if (!text) return
    onAddComment(text)
    setComment('')
  }

  function handleArchive(event) {
    event.preventDefault()
    onArchive(archiveReason)
  }

  return (
    <div className="card-scroll">
      <Thumbnail src={recipe.imageUrl} className="card-cover" />

      <div className="card-body">
        <h2 id="card-title" className="card-title">
          {recipe.title}
        </h2>

        {recipe.archived ? (
          <p className="archive-banner">
            <strong>Рецепт в архиве.</strong>
            {recipe.archiveReason ? ` Причина: ${recipe.archiveReason}` : ''}
          </p>
        ) : null}

        {link ? (
          <a className="card-source" href={link} target="_blank" rel="noopener noreferrer">
            <LinkIcon size={16} />
            <span className="card-source-domain">{domain || 'Оригинал'}</span>
            <span aria-hidden="true">↗</span>
          </a>
        ) : null}

        <div className="card-actions">
          {!recipe.archived && (
            <Button variant="outline" aria-pressed={recipe.isFavorite} onClick={onToggleFavorite}>
              <HeartIcon filled={recipe.isFavorite} size={18} />
              {recipe.isFavorite ? 'В избранном' : 'В избранное'}
            </Button>
          )}
          <Button variant="outline" onClick={onEdit}>
            <EditIcon size={18} />
            Редактировать
          </Button>
          {recipe.archived ? (
            <Button variant="outline" onClick={onRestore}>
              <ArchiveIcon size={18} />
              Вернуть из архива
            </Button>
          ) : askingArchive ? null : (
            <Button variant="outline" onClick={() => setAskingArchive(true)}>
              <ArchiveIcon size={18} />
              В архив
            </Button>
          )}
        </div>

        {askingArchive ? (
          <form className="archive-form" onSubmit={handleArchive}>
            <label htmlFor="archive-reason">Причина (необязательно)</label>
            <Input
              id="archive-reason"
              type="text"
              value={archiveReason}
              autoFocus
              placeholder="Например: слишком сладко"
              onChange={(event) => setArchiveReason(event.target.value)}
            />
            <div className="archive-form-actions">
              <Button
                variant="outline"
                onClick={() => {
                  setAskingArchive(false)
                  setArchiveReason('')
                }}
              >
                Отмена
              </Button>
              <Button variant="default" type="submit">
                В архив
              </Button>
            </div>
          </form>
        ) : null}

        {recipe.ingredients.length > 0 ? (
          <section className="card-section">
            <h3 className="section-title">Ингредиенты</h3>
            <ul className="ingredients">
              {recipe.ingredients.map((item, index) => (
                <li key={`${item}-${index}`}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {hasPreparation ? (
          <section className="card-section">
            <h3 className="section-title">Приготовление</h3>
            <p className="preparation-text">{preparationText}</p>
          </section>
        ) : null}

        <section className="card-section">
          <h3 className="section-title">
            Комментарии{comments.length > 0 ? ` · ${comments.length}` : ''}
          </h3>

          <form className="comment-form" onSubmit={handleAddComment}>
            <label className="sr-only" htmlFor="comment-text">
              Новый комментарий
            </label>
            <Textarea
              id="comment-text"
              value={comment}
              rows={3}
              placeholder="Как получилось? Что изменить в следующий раз?"
              onChange={(event) => setComment(event.target.value)}
            />
            <Button variant="default" type="submit" disabled={!comment.trim()} className="mt-3">
              Добавить комментарий
            </Button>
          </form>

          {comments.length > 0 ? (
            <ul className="comments">
              {comments.map((item) => (
                <li key={item.id} className="comment">
                  <p>{item.text}</p>
                  <time dateTime={item.createdAt}>{formatDateTime(item.createdAt)}</time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Заметок пока нет.</p>
          )}
        </section>
      </div>
    </div>
  )
}
