import { useEffect, useMemo, useRef, useState } from 'react'

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    const mql = window.matchMedia(query)
    function onChange(e) { setMatches(e.matches) }
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}
import { loadData, saveData } from './storage.js'
import { makeId, nowIso } from './helpers.js'
import { supabase } from './supabase.js'
import { getSession, signInWithPassword, signOut, onAuthStateChange } from './auth.js'
import { AddRecipeDialog } from './components/AddRecipeDialog.jsx'
import { RecipeCard } from './components/RecipeCard.jsx'
import { RecipeRow } from './components/RecipeRow.jsx'
import { AccountMenu } from './components/AccountMenu.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import { CloseIcon, EmptyState, PlusIcon, SearchIcon, BowlIcon } from './components/ui.jsx'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent } from '@/components/ui/dialog'

const TABS = [
  { id: 'all', label: 'Все' },
  { id: 'favorites', label: 'Избранное' },
  { id: 'archive', label: 'Архив' },
]

const TAB_EMPTY = {
  all: {
    title: 'Пока нет рецептов — добавьте первый',
    text: 'Ссылка на оригинал, фото, ингредиенты и заметки — всё в одном месте.',
  },
  favorites: {
    title: 'В избранном пока пусто',
    text: 'Нажмите на сердечко в списке или в карточке рецепта.',
  },
  archive: {
    title: 'В архиве пока пусто',
    text: 'Сюда попадают рецепты, которые вам не понравились.',
  },
}

/* ===== Основное приложение ===== */

export default function App() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [authUser, setAuthUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [recipes, setRecipes] = useState([])
  const [warning, setWarning] = useState(null)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [view, setView] = useState(null)
  const [toast, setToast] = useState(null)

  const recipesRef = useRef([])
  const toastTimer = useRef(null)

  // Проверка сессии при загрузке
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const { data } = await getSession()
      if (cancelled) return
      setCheckingAuth(false)
      if (data?.session?.user?.email) {
        setAuthUser({ email: data.session.user.email })
      }
    })()
    return () => { cancelled = true }
  }, [])

  // Подписка на изменения сессии (вход/выход из другой вкладки)
  useEffect(() => {
    const { data } = onAuthStateChange((_event, session) => {
      if (session?.user?.email) {
        setAuthUser({ email: session.user.email })
      } else {
        setAuthUser(null)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // Загрузка данных при входе
  useEffect(() => {
    if (!authUser) {
      setRecipes([])
      setWarning(null)
      return
    }
    const { data, warning: warn } = loadData(authUser.email)
    setRecipes(data.recipes)
    setWarning(warn || null)
    recipesRef.current = data.recipes
  }, [authUser])

  function notify(text, kind = 'info') {
    setToast({ text, kind })
  }

  useEffect(() => {
    if (!toast) return undefined
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(toastTimer.current)
  }, [toast])

  function commit(updater) {
    const next = typeof updater === 'function' ? updater(recipesRef.current) : updater
    recipesRef.current = next
    setRecipes(next)
    if (authUser) {
      const error = saveData(next, authUser.email)
      if (error) notify(error, 'error')
    }
  }

  const tabRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      if (tab === 'archive') return recipe.archived
      if (recipe.archived) return false
      if (tab === 'favorites') return recipe.isFavorite
      return true
    })
  }, [recipes, tab])

  const visibleRecipes = useMemo(() => {
    const sorted = [...tabRecipes].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    const needle = query.trim().toLocaleLowerCase('ru-RU')
    if (!needle) return sorted
    return sorted.filter((recipe) => recipe.title.toLocaleLowerCase('ru-RU').includes(needle))
  }, [tabRecipes, query])

  function handleLogout() {
    signOut()
    setAuthUser(null)
    setView(null)
    setTab('all')
    setQuery('')
  }

  function openAdd() {
    setView({ type: 'add' })
  }

  function openCard(id) {
    setView({ type: 'card', id })
  }

  function openEdit(id) {
    setView({ type: 'edit', id })
  }

  function handleSaveRecipe(draft) {
    const now = nowIso()
    const recipe = {
      ...draft,
      id: makeId(),
      isFavorite: false,
      archived: false,
      archiveReason: null,
      createdAt: now,
      updatedAt: now,
      comments: [],
    }
    commit((previous) => [recipe, ...previous])
    setView(null)
    setTab('all')
    setQuery('')
    notify('Рецепт добавлен')
  }

  function handleEditRecipe(id, draft) {
    const now = nowIso()
    commit((previous) =>
      previous.map((recipe) =>
        recipe.id === id
          ? {
              ...recipe,
              ...draft,
              updatedAt: now,
            }
          : recipe,
      ),
    )
    setView({ type: 'card', id })
    notify('Рецепт обновлён')
  }

  function toggleFavorite(id) {
    commit((previous) =>
      previous.map((recipe) =>
        recipe.id === id ? { ...recipe, isFavorite: !recipe.isFavorite, updatedAt: nowIso() } : recipe,
      ),
    )
  }

  function addComment(id, text) {
    const comment = { id: makeId(), text, createdAt: nowIso() }
    commit((previous) =>
      previous.map((recipe) =>
        recipe.id === id
          ? { ...recipe, comments: [comment, ...recipe.comments], updatedAt: nowIso() }
          : recipe,
      ),
    )
    notify('Комментарий добавлен')
  }

  function archiveRecipe(id, reason) {
    const cleanReason = reason.trim()
    commit((previous) =>
      previous.map((recipe) =>
        recipe.id === id
          ? {
              ...recipe,
              archived: true,
              archiveReason: cleanReason || null,
              updatedAt: nowIso(),
            }
          : recipe,
      ),
    )
    setView(null)
    notify('Рецепт отправлен в архив')
  }

  function restoreRecipe(id) {
    commit((previous) =>
      previous.map((recipe) =>
        recipe.id === id
          ? { ...recipe, archived: false, archiveReason: null, updatedAt: nowIso() }
          : recipe,
      ),
    )
    setView(null)
    notify('Рецепт возвращён из архива')
  }

  const activeRecipe = view?.id ? recipes.find((recipe) => recipe.id === view.id) : null

  const hasQuery = query.trim() !== ''

  // Экран входа
  if (checkingAuth) {
    return <div className="login"><div className="login-inner"><h1 className="login-title">Книга рецептов</h1><p className="login-subtitle">Проверяем вход…</p></div></div>
  }
  if (!authUser) {
    return <LoginScreen onLogin={setAuthUser} />
  }

  // Основное приложение
  return (
    <div className="app">
      <header className="app-header">
        <div className="header-top">
          <h1>Книга рецептов</h1>
          <div className="header-actions">
            <Button variant="default" size="default" onClick={openAdd}>
              <PlusIcon />
              Добавить
            </Button>
            <AccountMenu
              email={authUser.email}
              onLogout={handleLogout}
            />
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="tabs">
            {TABS.map((item) => (
              <TabsTrigger
                key={item.id}
                value={item.id}
                className="tab"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="search">
          <SearchIcon />
          <input
            type="search"
            value={query}
            placeholder="Поиск по названию"
            aria-label="Поиск по названию"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query ? (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Очистить поиск"
              onClick={() => setQuery('')}
            >
              <CloseIcon size={18} />
            </Button>
          ) : null}
        </div>
      </header>

      {warning ? (
        <div className="notice" role="status">
          <p>{warning}</p>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Скрыть уведомление"
            onClick={() => setWarning(null)}
          >
            <CloseIcon size={16} />
          </Button>
        </div>
      ) : null}

      <main className="app-layout">
        <div className="recipe-list-pane">
          {visibleRecipes.length > 0 ? (
            <ul className="recipe-list">
              {visibleRecipes.map((recipe) => (
                <RecipeRow
                  key={recipe.id}
                  recipe={recipe}
                  onOpen={() => openCard(recipe.id)}
                  onToggleFavorite={() => toggleFavorite(recipe.id)}
                  isActive={view?.type === 'card' && view.id === recipe.id}
                />
              ))}
            </ul>
          ) : hasQuery ? (
            <EmptyState
              title="Ничего не найдено"
              text={`По запросу «${query.trim()}» в этом разделе ничего нет.`}
              action={
                <Button variant="outline" onClick={() => setQuery('')}>
                  Сбросить поиск
                </Button>
              }
            />
          ) : (
            <EmptyState
              {...TAB_EMPTY[tab]}
              action={
                tab === 'all' ? (
                  <Button variant="default" onClick={openAdd}>
                    <PlusIcon />
                    Добавить рецепт
                  </Button>
                ) : null
              }
            />
          )}
        </div>

        {isDesktop ? (
          <div className="card-pane">
            {activeRecipe && view?.type === 'card' ? (
              <div className="card-pane-content">
                <button
                  type="button"
                  className="card-close-btn"
                  aria-label="Закрыть карточку"
                  onClick={() => setView(null)}
                >
                  <CloseIcon size={20} />
                </button>
                <RecipeCard
                  recipe={activeRecipe}
                  onClose={() => setView(null)}
                  onToggleFavorite={() => toggleFavorite(activeRecipe.id)}
                  onAddComment={(text) => addComment(activeRecipe.id, text)}
                  onArchive={(reason) => archiveRecipe(activeRecipe.id, reason)}
                  onRestore={() => restoreRecipe(activeRecipe.id)}
                  onEdit={() => openEdit(activeRecipe.id)}
                />
              </div>
            ) : (
              <div className="card-pane-empty">
                <BowlIcon size={40} />
                <span>Выберите рецепт, чтобы увидеть детали</span>
              </div>
            )}
          </div>
        ) : null}
      </main>

      {view?.type === 'add' ? (
        <Dialog open={true} onOpenChange={() => setView(null)}>
          <DialogContent position="bottom" className="modal--sheet" onOpenChange={() => setView(null)}>
            <AddRecipeDialog onClose={() => setView(null)} onSave={handleSaveRecipe} />
          </DialogContent>
        </Dialog>
      ) : null}

      {view?.type === 'edit' && activeRecipe ? (
        <Dialog open={true} onOpenChange={() => setView({ type: 'card', id: activeRecipe.id })}>
          <DialogContent position="bottom" className="modal--sheet" onOpenChange={() => setView({ type: 'card', id: activeRecipe.id })}>
            <AddRecipeDialog
              onClose={() => setView({ type: 'card', id: activeRecipe.id })}
              onSave={(draft) => handleEditRecipe(activeRecipe.id, draft)}
              initialData={activeRecipe}
            />
          </DialogContent>
        </Dialog>
      ) : null}

      {activeRecipe && view?.type === 'card' && !isDesktop ? (
        <Dialog open={true} onOpenChange={() => setView(null)}>
          <DialogContent position="card" className="modal--card" onOpenChange={() => setView(null)}>
            <RecipeCard
              recipe={activeRecipe}
              onClose={() => setView(null)}
              onToggleFavorite={() => toggleFavorite(activeRecipe.id)}
              onAddComment={(text) => addComment(activeRecipe.id, text)}
              onArchive={(reason) => archiveRecipe(activeRecipe.id, reason)}
              onRestore={() => restoreRecipe(activeRecipe.id)}
              onEdit={() => openEdit(activeRecipe.id)}
            />
          </DialogContent>
        </Dialog>
      ) : null}

      {toast ? (
        <div
          className={`toast${toast.kind === 'error' ? ' toast--error' : ''}`}
          role="status"
          aria-live="polite"
        >
          {toast.text}
        </div>
      ) : null}
    </div>
  )
}
