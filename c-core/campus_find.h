#ifndef CAMPUS_FIND_H
#define CAMPUS_FIND_H

#define CF_CODE_LENGTH 17
#define CF_NAME_LENGTH 61
#define CF_LOCATION_LENGTH 61
#define CF_DATE_LENGTH 11
#define CF_STATUS_LENGTH 24
#define CF_MAX_RECORDS 100

typedef struct {
    char code[CF_CODE_LENGTH];
    char name[CF_NAME_LENGTH];
    char type[12];
    char location[CF_LOCATION_LENGTH];
    char date[CF_DATE_LENGTH];
    char status[CF_STATUS_LENGTH];
} Barang;

/* Mengembalikan indeks pertama dengan kode yang sama persis, atau -1. */
int linear_search_code(const Barang records[], int count, const char code[]);

/* Mengurutkan array di tempat berdasarkan nama secara alfabetis A–Z. */
void bubble_sort_name(Barang records[], int count);

#endif

