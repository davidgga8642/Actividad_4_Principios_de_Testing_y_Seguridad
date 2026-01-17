/// <reference types="cypress" />

describe('Dashboard', () => {
  it('carga datos usando fixtures de aboutme y projects', () => {
    cy.checkAuth();
    cy.mockDashboardApi();
    cy.visit('/dashboard');
    
    cy.wait(['@getAboutMe', '@getProjects']).then((interceptions) => {
      expect(interceptions[0].response?.statusCode).to.equal(200);
      expect(interceptions[1].response?.statusCode).to.equal(200);
    });
    
    cy.contains(/test|David|Portfolio/i).should('be.visible');
  });

  it('muestra los datos del fixture correctamente', () => {
    cy.checkAuth();
    cy.mockDashboardApi();
    cy.visit('/dashboard');
    
    cy.wait(['@getAboutMe', '@getProjects']);
    
    cy.get('body').should('not.contain', 'error');
    cy.get('body').should('not.contain', 'Error');
  });

  it('muestra estado de loading cuando hay retraso en las APIs', () => {
    cy.checkAuth();
    cy.mockDashboardApi({ delay: 1000 });
    cy.visit('/dashboard');
    
    cy.getByTestId('loader').should('be.visible');
    
    cy.wait(['@getAboutMe', '@getProjects']);
    
    cy.getByTestId('loader').should('not.exist');
  });

  it('desaparece el loading después de completar las peticiones', () => {
    cy.checkAuth();
    cy.mockDashboardApi({ delay: 500 });
    cy.visit('/dashboard');
    
    cy.wait(['@getAboutMe', '@getProjects']);
    
    cy.getByTestId('loader').should('not.exist');
  });
  it('muestra mensaje de error cuando las APIs fallan', () => {
    cy.checkAuth();
    cy.mockDashboardApi({ error: true });
    cy.visit('/dashboard');
    
    cy.wait(['@getAboutMe', '@getProjects']);
    cy.wait(500);
    
    cy.contains(/error|problema|fallo/i).should('exist');
  });

  it('mantiene el usuario en dashboard cuando ocurre error', () => {
    cy.checkAuth();
    cy.mockDashboardApi({ error: true });
    cy.visit('/dashboard');
    
    cy.wait(['@getAboutMe', '@getProjects']);
    
    cy.url().should('include', '/dashboard');
  });

  it('permite navegar a Home desde el header', () => {
    cy.checkAuth();
    cy.mockDashboardApi();
    cy.visit('/dashboard');
    
    cy.wait(['@getAboutMe', '@getProjects']);
    cy.wait(500);
    
    cy.contains('a', /home|inicio/i).click();
    
    cy.url().should('not.include', '/dashboard');
  });
});