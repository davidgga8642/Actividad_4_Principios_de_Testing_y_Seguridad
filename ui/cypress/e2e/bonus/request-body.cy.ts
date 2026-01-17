/// <reference types="cypress" />
describe('Login request body', () => {
  it('debe enviar credenciales correctamente', () => {
    cy.intercept('POST', '**/auth/login', (req) => {
      if (typeof req.body === 'string') {
        expect(req.body).to.include('email=');
        expect(req.body).to.include('password=');
      } else {
        expect(req.body).to.have.property('email');
        expect(req.body).to.have.property('password');
      }

      req.reply({ statusCode: 200, body: { token: 'fake.token.here' } });
    }).as('login');

    cy.visit('/login');

    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('test123');
    cy.get('button[type="submit"], input[type="submit"]').click();

    cy.wait('@login');
  });
});