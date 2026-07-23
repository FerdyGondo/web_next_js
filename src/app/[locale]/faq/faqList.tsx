"use client"
import React from "react"
import "./faq.scss"
import { FaqType } from "@/types/faq"
import { convertHtmlToReact } from "@hedgedoc/html-to-react"
import { decode } from "html-entities"

export default function FaqList({ faqs }: { faqs: FaqType[] }) {
  return (
    <div className="container-article">
      {faqs.map((faq, index) => (
        <div key={faq.faq_id} id={`faq-${faq.faq_id}`}>
          {index == 0 && <h2>{faq.subject}</h2>}
          {!faqs[index - 1] ||
            (faq.subject !== faqs[index - 1].subject && <h2>{faq.subject}</h2>)}

          <div className="collapse collapse-plus border border-base-300">
            <input type="checkbox" />
            <div className="collapse-title text-xl font-medium">
              {faq.question}
            </div>
            <div className="collapse-content">
              <div className="collapse-content-inner">
                {convertHtmlToReact(
                  decode(faq.answer, { level: "html5" }).toString(),
                )}
              </div>

              {/* <p>{convertHtmlToReact(decodeEntity(faq.answer)).toString()}</p> */}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
