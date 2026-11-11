import {ConflictException,NotFoundException} from '@nestjs/common';
import {customerNotFoundMessage,customerNotUniqueMessage} from './identifier.js';

// Query only the current authorized scope. Reject ambiguity before any writes;
// database uniqueness is an additional protection, never a reason to pick a row.
export function uniqueCustomerMatch<T>(matches:readonly T[]):T {
 if(matches.length===0)throw new NotFoundException(customerNotFoundMessage);
 if(matches.length!==1)throw new ConflictException(customerNotUniqueMessage);
 return matches[0];
}
