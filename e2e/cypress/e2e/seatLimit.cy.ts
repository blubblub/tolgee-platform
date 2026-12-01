import { createUser, deleteUserSql } from '../common/apiCalls/common';
import 'cypress-file-upload';
import { fillAndSubmitSignUpForm, visitSignUp } from '../common/login';

// Blub Blub fork: the no-subscription default is 100 seats (upstream: 10)
const SEAT_LIMIT = 100;

describe('User Limit', { retries: 5 }, () => {
  const generatedUserNames = [];

  beforeEach(() => {
    for (let i = 1; i <= SEAT_LIMIT + 1; i++) {
      generatedUserNames.push(`user${i}@user.com`);
    }
  });

  afterEach(() => {
    generatedUserNames.forEach((username) => {
      deleteUserSql(username);
    });
  });

  it('throws when over limit', () => {
    visitSignUp();
    generatedUserNames.forEach((username, index) => {
      if (index >= SEAT_LIMIT) {
        return;
      }
      createUser(username, 'password', 'user');
    });
    fillAndSubmitSignUpForm(generatedUserNames[SEAT_LIMIT], true);
    cy.contains('exceeded').should('be.visible');
    cy.contains('seats').should('be.visible');
  });
});
