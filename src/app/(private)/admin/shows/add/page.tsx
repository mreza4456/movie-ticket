 import PageTittle from "@/components/ui/page-tittle";
import React from "react";
import ShowForm from "../_components/show-form";
 
 
 function AddShowsPage(){
     return(
        <div>

            <PageTittle tittle="Shows"/>
           <ShowForm formType="add"/>
        </div>
     )
 }
 export default AddShowsPage;