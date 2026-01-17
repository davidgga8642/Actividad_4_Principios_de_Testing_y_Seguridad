/// <reference types="cypress" />

describe('Flujo completo Landing → Dashboard → Login', () => {
  it('debe permitir navegar por todo el flujo', () => {
    cy.visit('/');
    cy.contains(/portfolio|landing|welcome/i).should('be.visible');
    cy.contains('a', /dashboard/i).click({ force: true });
    cy.url().should('include', '/dashboard');
  });

  it('completa un flujo completo: landing → dashboard → login', () => {
    
    cy.mockDashboardApi();
    cy.mockLoginApi({ success: true });

    
    cy.visit('/');
    cy.contains(/portfolio|landing|welcome/i).should('be.visible');

    
    cy.checkAuth();
    cy.visitWithMocks('/dashboard');
    cy.wait(['@getAboutMe', '@getProjects']);
    
    cy.contains(/test|David|Portfolio/i).should('be.visible');

    cy.visit('/login');

    cy.getByTestId('email-input').should('be.visible');
    cy.getByTestId('password-input').should('be.visible');

    const email = 'user@example.com';
    const password = 'password123';

    cy.getByTestId('email-input').type(email);
    cy.getByTestId('password-input').type(password);
    cy.getByTestId('email-input').should('have.value', email);
    cy.getByTestId('password-input').should('have.value', password);

    cy.getByTestId('submit-button').click();

    cy.wait('@loginSuccess').then((interception) => {
      expect(interception.response?.statusCode).to.equal(200);
      expect(interception.request.method).to.equal('POST');
    });
  });

  it('maneja errores en login y permite reintentar', () => {
 
    cy.mockLoginApi({ success: false });

    cy.visit('/login');

    const email = 'wrong@example.com';
    const password = 'wrongpassword';

    cy.getByTestId('email-input').type(email);
    cy.getByTestId('password-input').type(password);
    cy.getByTestId('submit-button').click();

    cy.wait('@loginError');
    cy.url().should('include', '/login');

    cy.getByTestId('email-input').clear();
    cy.getByTestId('password-input').clear();

    cy.mockLoginApi({ success: true });

    const correctEmail = 'correct@example.com';
    const correctPassword = 'correctpassword';

    cy.getByTestId('email-input').type(correctEmail);
    cy.getByTestId('password-input').type(correctPassword);
    cy.getByTestId('submit-button').click();

    cy.wait('@loginSuccess').then((interception) => {
      expect(interception.response?.statusCode).to.equal(200);
    });
  });

  it('muestra estados de loading durante la navegación', () => {
    cy.mockDashboardApi({ delay: 1500 });
    cy.checkAuth();

    cy.visitWithMocks('/dashboard', { delay: 1500 });

    cy.getByTestId('loader').should('be.visible');

   
    cy.wait(['@getAboutMe', '@getProjects']);

    
    cy.getByTestId('loader').should('not.exist');

   
    cy.contains(/test|David|Portfolio/i).should('be.visible');
  });
});