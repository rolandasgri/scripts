#!/bin/sh

export TEST_ENV=stg-uk

#npm run test:cps -- -t "presented"

npm run test:paa -- -t "createTicket"

