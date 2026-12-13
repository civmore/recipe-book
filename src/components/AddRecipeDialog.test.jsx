import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddRecipeDialog } from './AddRecipeDialog.jsx'

function setup(props = {}) {
  const onSave = vi.fn()
  const onClose = vi.fn()
  const user = userEvent.setup()
  render(<AddRecipeDialog onSave={onSave} onClose={onClose} {...props} />)
  return { user, onSave, onClose }
}

describe('Форма рецепта', () => {
  it('сохраняет рецепт с названием и ингредиентами', async () => {
    const { user, onSave } = setup()

    await user.type(screen.getByLabelText(/Название/), '  Паста с томатами  ')
    await user.type(screen.getByLabelText('Ингредиенты'), '- помидоры{enter}чеснок')
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith({
      title: 'Паста с томатами',
      sourceUrl: null,
      imageUrl: null,
      ingredients: ['помидоры', 'чеснок'],
      preparation: '',
    })
  })

  it('не сохраняет рецепт без названия и показывает подсказку', async () => {
    const { user, onSave } = setup()

    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByText('Введите название')).toBeVisible()
  })

  it('считает название из одних пробелов пустым', async () => {
    const { user, onSave } = setup()

    await user.type(screen.getByLabelText(/Название/), '    ')
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByText('Введите название')).toBeVisible()
  })

  it('во время сохранения блокирует кнопки', () => {
    setup({ saving: true })

    expect(screen.getByRole('button', { name: 'Сохраняю…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Отмена' })).toBeDisabled()
  })

  it('при редактировании подставляет текущие значения', () => {
    setup({
      initialData: {
        title: 'Борщ',
        sourceUrl: null,
        imageUrl: null,
        ingredients: ['свёкла', 'капуста'],
        preparation: 'Варить час.',
      },
    })

    expect(screen.getByLabelText(/Название/)).toHaveValue('Борщ')
    expect(screen.getByLabelText('Ингредиенты')).toHaveValue('свёкла\nкапуста')
    expect(screen.getByRole('button', { name: 'Сохранить изменения' })).toBeEnabled()
  })
})
