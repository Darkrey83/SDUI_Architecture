

#ifndef NETGUARD_PROXY_TLS_H
#define NETGUARD_PROXY_TLS_H

#include <stdint.h>

void parse_tls_header(const char *data, size_t data_len, char *hostname);

#endif //NETGUARD_PROXY_TLS_H
