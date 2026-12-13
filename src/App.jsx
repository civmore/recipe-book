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
import { loadData, addRecipe, updateRecipe, addComment as storageAddComment, toggleFavorite as storageToggleFavorite, archiveRecipe as storageArchiveRecipe, restoreRecipe as storageRestoreRecipe } from './storage.js'
import { nowIso } from './helpers.js'
import { getSession, signOut, onAuthStateChange } from './auth.js'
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

// Идентификатор комментария (хранится внутри jsonb-колонки comments)
function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `c-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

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
  const [saving, setSaving] = useState(false)

  const recipesRef = useRef([])
  const savingRef = useRef(false)
  const toastTimer = useRef(null)

  // Проверка сессии при загрузке
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const { data } = await getSession()
      if (cancelled) return
      setCheckingAuth(false)
      if (data?.session?.user?.email) {
        setAuthUser({ email: data.session.user.email, id: data.session.user.id })
      }
    })()
    return () => { cancelled = true }
  }, [])

  // Подписка на изменения сессии (вход/выход из другой вкладки)
  useEffect(() => {
    const { data } = onAuthStateChange((_event, session) => {
      if (session?.user?.email) {
        setAuthUser({ email: session.user.email, id: session.user.id })
      } else {
        setAuthUser(null)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // Загрузка данных при входе
  async function loadRecipes(userId, isCancelled = () => false) {
    try {
      const data = await loadData(userId)
      if (isCancelled()) return
      recipesRef.current = data
      setRecipes(data)
      setWarning(null)
    } catch (err) {
      if (isCancelled()) return
      setWarning('Не удалось загрузить рецепты')
    }
  }

  useEffect(() => {
    recipesRef.current = []
    setRecipes([])
    setWarning(null)
    if (!authUser) return undefined
    let cancelled = false
    loadRecipes(authUser.id, () => cancelled)
    return () => { cancelled = true }
  }, [authUser?.id])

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

  // После входа берём пользователя из сессии Supabase, а не из формы:
  // так в состоянии всегда есть и email, и id.
  async function handleLogin() {
    const { data } = await getSession()
    const user = data?.session?.user
    if (user?.email) setAuthUser({ email: user.email, id: user.id })
  }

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

  async function handleSaveRecipe(draft) {
    if (savingRef.current) return
    savingRef.current = true
    setSaving(true)
    try {
      const recipe = await addRecipe(draft, authUser.id)
      commit((previous) => [recipe, ...previous])
      setView(null)
      setTab('all')
      setQuery('')
      notify('Рецепт добавлен')
    } catch (err) {
      notify('Не удалось добавить рецепт', 'error')
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  async function handleEditRecipe(id, draft) {
    if (savingRef.current) return
    savingRef.current = true
    setSaving(true)
    try {
      const updated = await updateRecipe(id, draft, authUser.id)
      commit((previous) =>
        previous.map((recipe) => (recipe.id === id ? { ...recipe, ...updated } : recipe)),
      )
      setView({ type: 'card', id })
      notify('Рецепт обновлён')
    } catch (err) {
      notify('Не удалось обновить рецепт', 'error')
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  async function toggleFavorite(id) {
    const recipe = recipesRef.current.find((r) => r.id === id)
    if (!recipe) return
    const next = !recipe.isFavorite
    commit((previous) =>
      previous.map((r) =>
        r.id === id ? { ...r, isFavorite: next, updatedAt: nowIso() } : r,
      ),
    )
    try {
      await storageToggleFavorite(id, next, authUser.id)
    } catch (err) {
      commit((previous) =>
        previous.map((r) =>
          r.id === id ? { ...r, isFavorite: !next, updatedAt: nowIso() } : r,
        ),
      )
      notify('Не удалось сохранить', 'error')
    }
  }

  async function addComment(id, text) {
    const recipe = recipesRef.current.find((r) => r.id === id)
    if (!recipe) return
    const comment = { id: makeId(), text, createdAt: nowIso() }
    commit((previous) =>
      previous.map((r) =>
        r.id === id
          ? { ...r, comments: [comment, ...r.comments], updatedAt: nowIso() }
          : r,
      ),
    )
    try {
      await storageAddComment(id, comment, authUser.id)
    } catch (err) {
      commit((previous) =>
        previous.map((r) =>
          r.id === id ? { ...r, comments: r.comments.filter((c) => c.id !== comment.id), updatedAt: nowIso() } : r,
        ),
      )
      notify('Не удалось добавить комментарий', 'error')
    }
  }

  async function archiveRecipe(id, reason) {
    const cleanReason = reason.trim()
    try {
      await storageArchiveRecipe(id, cleanReason, authUser.id)
      commit((previous) =>
        previous.map((recipe) =>
          recipe.id === id
            ? { ...recipe, archived: true, archiveReason: cleanReason || null, updatedAt: nowIso() }
            : recipe,
        ),
      )
      setView(null)
    } catch (err) {
      notify('Не удалось отправить в архив', 'error')
    }
  }

  async function restoreRecipe(id) {
    try {
      await storageRestoreRecipe(id, authUser.id)
      commit((previous) =>
        previous.map((recipe) =>
          recipe.id === id
            ? { ...recipe, archived: false, archiveReason: null, updatedAt: nowIso() }
            : recipe,
        ),
      )
      setView(null)
    } catch (err) {
      notify('Не удалось вернуть из архива', 'error')
    }
  }

  const activeRecipe = view?.id ? recipes.find((recipe) => recipe.id === view.id) : null

  const hasQuery = query.trim() !== ''

  // Экран входа
  if (checkingAuth) {
    return <div className="login"><div className="login-inner"><h1 className="login-title">Книга рецептов</h1><p className="login-subtitle">Проверяем вход…</p></div></div>
  }
  if (!authUser) {
    return <LoginScreen onLogin={handleLogin} />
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
          <Button variant="outline" size="sm" onClick={() => loadRecipes(authUser.id)}>
            Повторить
          </Button>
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
        <Dialog open={true} onOpenChange={() => !saving && setView(null)}>
          <DialogContent position="bottom" className="modal--sheet" onOpenChange={() => !saving && setView(null)}>
            <AddRecipeDialog onClose={() => !saving && setView(null)} onSave={handleSaveRecipe} saving={saving} />
          </DialogContent>
        </Dialog>
      ) : null}

      {view?.type === 'edit' && activeRecipe ? (
        <Dialog open={true} onOpenChange={() => !saving && setView({ type: 'card', id: activeRecipe.id })}>
          <DialogContent position="bottom" className="modal--sheet" onOpenChange={() => !saving && setView({ type: 'card', id: activeRecipe.id })}>
            <AddRecipeDialog
              onClose={() => !saving && setView({ type: 'card', id: activeRecipe.id })}
              onSave={(draft) => handleEditRecipe(activeRecipe.id, draft)}
              initialData={activeRecipe}
              saving={saving}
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
