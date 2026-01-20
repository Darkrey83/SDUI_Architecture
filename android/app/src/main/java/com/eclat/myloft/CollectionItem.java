package com.eclat.myloft;

public class CollectionItem {

    String title;
    String id;
    Boolean isSelected;

    public CollectionItem() {
    }

    public CollectionItem(String title, String id, Boolean isSelected) {
        this.title = title;
        this.id = id;
        this.isSelected = isSelected;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public Boolean getIsSelected() {
        return isSelected;
    }


    public void setIsSelected(Boolean isSelected) {
        this.isSelected = isSelected;
    }
}