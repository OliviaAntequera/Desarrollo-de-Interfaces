import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import DrinkStepperCard from '../components/DrinkStepperCard.vue';

describe('DrinkStepperCard (Prueba de componente visual)', () => {
  it('renderiza el estado inicial con cantidad 0 y subtotal 0,00 €', () => {
    const wrapper = mount(DrinkStepperCard, {
      props: {
        productName: 'Cerveza de barril',
        unitPrice: '1,50',
      },
    });

    expect(wrapper.text()).toContain('Cerveza de barril');
    expect(wrapper.get('[data-testid="quantity-display"]').text()).toBe('0');
    expect(wrapper.get('[data-testid="subtotal-display"]').text()).toBe('0,00 €');
    expect(wrapper.get('[data-testid="btn-decrement"]').attributes('disabled')).toBeDefined();
  });

  it('incrementa la cantidad, actualiza el subtotal y emite consumption-changed al pulsar +', async () => {
    const wrapper = mount(DrinkStepperCard, {
      props: {
        productName: 'Bocadillo de lomo',
        unitPrice: 4.5,
      },
    });

    await wrapper.get('[data-testid="btn-increment"]').trigger('click');
    await wrapper.get('[data-testid="btn-increment"]').trigger('click');

    expect(wrapper.get('[data-testid="quantity-display"]').text()).toBe('2');
    expect(wrapper.get('[data-testid="subtotal-display"]').text()).toBe('9,00 €');

    // Comprobamos que el evento personalizado se emitió 2 veces con el payload exacto
    const emittedEvents = wrapper.emitted('consumption-changed');
    expect(emittedEvents).toHaveLength(2);
    expect(emittedEvents[1][0]).toEqual({
      productName: 'Bocadillo de lomo',
      quantity: 2,
      subtotal: 9,
    });
  });

  it('respeta el límite de stock máximo, deshabilita + y muestra aviso accesible', async () => {
    const wrapper = mount(DrinkStepperCard, {
      props: {
        productName: 'Refresco',
        unitPrice: 2,
        maxStock: 2,
      },
    });

    const btnInc = wrapper.get('[data-testid="btn-increment"]');
    await btnInc.trigger('click');
    await btnInc.trigger('click');

    expect(wrapper.get('[data-testid="quantity-display"]').text()).toBe('2');
    expect(btnInc.attributes('disabled')).toBeDefined();
    expect(wrapper.get('[data-testid="warning-message"]').text()).toContain('Última unidad disponible');
  });

  it('vuelve al estado inicial limpio al ejecutar el método público reset()', async () => {
    const wrapper = mount(DrinkStepperCard, {
      props: {
        productName: 'Agua mineral',
        unitPrice: 1,
      },
    });

    await wrapper.get('[data-testid="btn-increment"]').trigger('click');
    expect(wrapper.vm.getQuantity()).toBe(1);

    // Invocamos el método público expuesto por defineExpose
    wrapper.vm.reset();
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.getQuantity()).toBe(0);
    expect(wrapper.get('[data-testid="quantity-display"]').text()).toBe('0');
    expect(wrapper.get('[data-testid="subtotal-display"]').text()).toBe('0,00 €');
  });

  it('bloquea toda interacción cuando la prop disabled es true', async () => {
    const wrapper = mount(DrinkStepperCard, {
      props: {
        productName: 'Cubata',
        unitPrice: 6,
        disabled: true,
      },
    });

    await wrapper.get('[data-testid="btn-increment"]').trigger('click');

    expect(wrapper.get('[data-testid="quantity-display"]').text()).toBe('0');
    expect(wrapper.emitted('consumption-changed')).toBeUndefined();
  });
});