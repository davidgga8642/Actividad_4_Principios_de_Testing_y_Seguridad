/// <reference types="cypress" />

Cypress.Commands.add(
  'mockLoginApi',
  (options?: { success?: boolean; delay?: number }) => {
    const success = options?.success !== false;
    const delay = options?.delay || 0;

    if (success) {
      cy.intercept('POST', '**/auth/login', (req) => {
        req.reply({
          statusCode: 200,
          delay,
          body: {
            token: 'fake-jwt-token',
            user: { id: '1', email: 'test@example.com', name: 'Test User' }
          }
        });
      }).as('loginSuccess');
    } else {
      cy.intercept('POST', '**/auth/login', (req) => {
        req.reply({
          statusCode: 401,
          delay,
          body: { message: 'Invalid credentials' }
        });
      }).as('loginError');
    }
  }
);

Cypress.Commands.add(
  'mockDashboardApi',
  (options?: { delay?: number; error?: boolean }) => {
    const delay = options?.delay || 0;
    const error = options?.error || false;

    if (error) {
      cy.intercept('GET', '**/v1/aboutme/', {
        statusCode: 500,
        delay,
        body: { message: 'Server error' }
      }).as('getAboutMe');

      cy.intercept('GET', '**/v1/projects/', {
        statusCode: 500,
        delay,
        body: { message: 'Server error' }
      }).as('getProjects');
    } else {
      cy.intercept('GET', '**/v1/aboutme/', {
        statusCode: 200,
        delay,
        fixture: 'aboutme.json'
      }).as('getAboutMe');

      cy.intercept('GET', '**/v1/projects/', {
        statusCode: 200,
        delay,
        fixture: 'projects.json'
      }).as('getProjects');
    }
  }
);

Cypress.Commands.add('checkAuth', () => {
  const token = JSON.stringify('fake-jwt-token');
  const user = JSON.stringify({ 
    id: '1', 
    email: 'test@example.com', 
    name: 'Test User' 
  });
  window.localStorage.setItem('token', token);
  window.localStorage.setItem('user', user);
});

Cypress.Commands.add('getByTestId', (testId: string) => {
  return cy.get(`[data-testid="${testId}"]`);
});

Cypress.Commands.add(
  'visitWithMocks',
  (path: string, options?: { delay?: number; error?: boolean }) => {
    cy.mockDashboardApi(options);
    cy.visit(path);
  }
);

declare global {
  namespace Cypress {
    interface Chainable {
      mockLoginApi(options?: { success?: boolean; delay?: number }): Chainable<void>;
      mockDashboardApi(options?: { delay?: number; error?: boolean }): Chainable<void>;
      checkAuth(): Chainable<void>;
      getByTestId(testId: string): Chainable<JQuery<HTMLElement>>;
      visitWithMocks(
        path: string,
        options?: { delay?: number; error?: boolean }
      ): Chainable<void>;
    }
  }
}

export {};