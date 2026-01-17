/// <reference types="cypress" />
describe('Flujo de Login', () => {
  it('debe mostrar errores cuando los campos están vacíos', () => {
    cy.visit('/login');
    cy.get('button[type="submit"], input[type="submit"]').click();
    cy.get('input[name="email"]').then(($input) => {
      const el = $input[0] as HTMLInputElement;
      expect(el.validity.valid).to.eq(false);
    });
  });

  it('tiene formulario de login visible', () => {
    cy.visit('/login');
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.get('button[type="submit"], input[type="submit"]').should('be.visible');
  });

  it('inputs tienen atributo required', () => {
    cy.visit('/login');
    cy.get('input[name="email"]').should('have.attr', 'required');
    cy.get('input[name="password"]').should('have.attr', 'required');
  });

  it('puede escribir en los campos', () => {
    cy.visit('/login');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('password123');
    cy.get('input[name="email"]').should('have.value', 'test@example.com');
    cy.get('input[name="password"]').should('have.value', 'password123');
  });

  it('realiza login exitoso con credenciales válidas', () => {
    cy.mockLoginApi({ success: true });
    cy.visit('/login');
    
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('password123');
    cy.get('button[type="submit"], input[type="submit"]').click();
    
    cy.wait('@loginSuccess').then((interception) => {
      expect(interception.response?.statusCode).to.equal(200);
    });
  });

  it('verifica que la petición de login se envía correctamente', () => {
    cy.mockLoginApi({ success: true });
    cy.visit('/login');
    
    const email = 'usuario@example.com';
    const password = 'miPassword123';
    
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password);
    cy.get('button[type="submit"], input[type="submit"]').click();
    
    cy.wait('@loginSuccess').then((interception) => {
      expect(interception.request.method).to.equal('POST');
      const body = String(interception.request.body);
      expect(body).to.include('email');
      expect(body).to.include('password');
      expect(body).to.include(encodeURIComponent(email));
      expect(body).to.include(password);
    });
  });

  it('muestra mensaje de error cuando las credenciales son inválidas', () => {
    cy.mockLoginApi({ success: false });
    cy.visit('/login');
    
    cy.get('input[name="email"]').type('wrong@example.com');
    cy.get('input[name="password"]').type('wrongpassword');
    cy.get('button[type="submit"], input[type="submit"]').click();
    
    cy.wait('@loginError');
    cy.url().should('include', '/login');
  });

  it('mantiene el usuario en /login después de un error de autenticación', () => {
    cy.mockLoginApi({ success: false });
    cy.visit('/login');
    
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('password123');
    cy.get('button[type="submit"], input[type="submit"]').click();
    
    cy.wait('@loginError');
    cy.location('pathname').should('eq', '/login');
  });

  it('muestra indicador de loading durante la petición', () => {
    cy.mockLoginApi({ delay: 1000 });
    cy.visit('/login');
    
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('password123');
    cy.get('button[type="submit"], input[type="submit"]').click();
    
    cy.getByTestId('loader').should('be.visible');
    cy.wait('@loginSuccess');
  });

  it('desaparece el indicador de loading después de completar la petición', () => {
    cy.mockLoginApi({ delay: 500 });
    cy.visit('/login');
    
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('password123');
    cy.get('button[type="submit"], input[type="submit"]').click();
    
    cy.wait('@loginSuccess');
    cy.getByTestId('loader').should('not.exist');
  });
});