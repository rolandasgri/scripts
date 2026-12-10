#!/bin/sh

export TEST_ENV=stg-uk
#export TEST_ENV=local 
export HTTP_DEBUG=1

#npm run test:cps -- -t "presented"

#npm run test:paa -- -t "createTicket"

#npm run test:ppa -- -t "ping"

npm run test:ppa -- -t "createIntake"
