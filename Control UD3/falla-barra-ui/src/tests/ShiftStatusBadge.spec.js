import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ShiftStatusBadge from '../components/ShiftStatusBadge.vue';

describe('ShiftStatusBadge (Prueba de componente visual)', () => {
  it('sincroniza texto, clase CSS y etiqueta accesible según el estado', () => {
    const wrapper = mount(ShiftStatusBadge, {
      props: {
        state: 'EN_TURNO',
      },
    });

    const badge = wrapper.get('[data-testid="shift-badge"]');
    expect(badge.text()).toBe('En turno');
    expect(badge.classes()).toContain('shift-active');
    expect(badge.classes()).not.toContain('shift-free');
    expect(badge.attributes('aria-label')).toContain('En turno activo');
  });

  it('cambia limpiamente de clase CSS al actualizar la prop state sin acumular clases antiguas', async () => {
    const wrapper = mount(ShiftStatusBadge, {
      props: {
        state: 'LIBRE',
      },
    });

    const badge = wrapper.get('[data-testid="shift-badge"]');
    expect(badge.classes()).toContain('shift-free');

    await wrapper.setProps({ state: 'DESCANSO' });

    expect(badge.text()).toBe('Descanso');
    expect(badge.classes()).toContain('shift-break');
    expect(badge.classes()).not.toContain('shift-free');
  });

  it('emite state-cycle-requested con el siguiente estado solo si interactive es true', async () => {
    const nonInteractive = mount(ShiftStatusBadge, {
      props: { state: 'LIBRE', interactive: false },
    });
    await nonInteractive.get('[data-testid="shift-badge"]').trigger('click');
    expect(nonInteractive.emitted('state-cycle-requested')).toBeUndefined();

    const interactiveBadge = mount(ShiftStatusBadge, {
      props: { state: 'LIBRE', interactive: true },
    });
    await interactiveBadge.get('[data-testid="shift-badge"]').trigger('click');
    expect(interactiveBadge.emitted('state-cycle-requested')[0]).toEqual(['EN_TURNO']);
  });
});