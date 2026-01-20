import { Subject } from 'rxjs';

const subject = new Subject();

export const messageService = {
    sendMessage: (tab, message) => subject.next({ tab: tab, message: message }),
    clearMessages: () => subject.next(),
    getMessage: () => subject.asObservable()
};