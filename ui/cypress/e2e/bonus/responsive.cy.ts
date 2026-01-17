/// <reference types="cypress" />

describe('Responsive', () => {
  it('debe funcionar en viewport mobile (iphone-x)', () => {
    cy.viewport('iphone-x');
    cy.visit('/');

    cy.get('body').should('be.visible');
    // Buscar elementos que realmente existen (links del header)
    cy.contains('a', /home|inicio|dashboard/i).should('exist');
    cy.contains(/portfolio|testing|dashboard|bienvenido|login/i).should(
      'exist',
    );
  });
});