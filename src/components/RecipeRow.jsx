import { HeartIcon, SourceBadge, Thumbnail } from './ui.jsx'
import { Button } from '@/components/ui/button'

export function RecipeRow({ recipe, onOpen, onToggleFavorite, isActive }) {
  return (
    <li className={`recipe-row${isActive ? ' is-active' : ''}`}>
      <button type="button" className="recipe-open" onClick={onOpen}>
        <Thumbnail src={recipe.imageUrl} />
        <span className="row-body">
          <span className="row-title">{recipe.title}</span>
        </span>
      </button>
      {!recipe.archived && (
        <Button
          variant="ghost"
          size="icon"
          aria-pressed={recipe.isFavorite}
          aria-label={recipe.isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
          onClick={onToggleFavorite}
          className="heart-btn"
        >
          <HeartIcon filled={recipe.isFavorite} />
        </Button>
      )}
    </li>
  )
}
